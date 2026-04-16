from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import json
import re
import string
import random
from pathlib import Path
from pydantic import BaseModel, ConfigDict
from typing import List, Optional, Any, Dict
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# AI config
AI_API_KEY = os.environ.get('ANTHROPIC_API_KEY', '')
AI_PROVIDER = "anthropic"
AI_MODEL = "claude-sonnet-4-20250514"

# Fast model for high-volume / creative generation (persona simulation)
# gemini-2.0-flash is ~50x faster for this use case
AI_PROVIDER_FAST = "gemini"
AI_MODEL_FAST = "gemini-2.0-flash"

async def call_ai(prompt: str, system: str = "You are a helpful product management AI assistant. Always respond with valid JSON when asked.", fast: bool = False) -> str:
    """Make a single AI call and return the text response."""
    provider = AI_PROVIDER_FAST if fast else AI_PROVIDER
    model = AI_MODEL_FAST if fast else AI_MODEL
    chat = LlmChat(
        api_key=AI_API_KEY,
        session_id=str(uuid.uuid4()),
        system_message=system
    ).with_model(provider, model)
    
    response = await chat.send_message(UserMessage(text=prompt))
    return response

# Create the main app without a prefix
app = FastAPI(title="Pulse API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ─── Configure logging ────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ─── Helper: Parse JSON from Claude response ──────────────────────────────────
def extract_json(text: str) -> dict:
    """Extract JSON from Claude response, handling markdown code blocks."""
    # Try to find JSON in code blocks first
    pattern = r'```(?:json)?\s*([\s\S]*?)```'
    matches = re.findall(pattern, text)
    if matches:
        for match in matches:
            try:
                return json.loads(match.strip())
            except:
                continue
    # Try direct JSON parse
    try:
        return json.loads(text.strip())
    except:
        pass
    # Try to find first { to last }
    start = text.find('{')
    end = text.rfind('}')
    if start != -1 and end != -1:
        try:
            return json.loads(text[start:end+1])
        except:
            pass
    raise ValueError(f"Could not extract JSON from response: {text[:200]}")

# ─── AI Prompt Templates ───────────────────────────────────────────────────────
def get_cohort_prompt(input_data: dict) -> str:
    return f"""You are a UX research expert helping a product manager identify interview cohorts.

Product context: {input_data.get('productDescription', '')}
Research goals: {input_data.get('researchGoals', '')}
Target users: {input_data.get('targetUsers', '')}

Identify 3-4 distinct user cohorts for interviews. Return ONLY valid JSON:
{{
  "cohorts": [
    {{
      "name": "Cohort name",
      "description": "Who they are and why they matter",
      "recruitmentSignals": ["Signal 1", "Signal 2", "Signal 3"],
      "exclusionCriteria": ["Exclude if...", "Exclude if..."]
    }}
  ]
}}"""

def get_plan_prompt(input_data: dict) -> str:
    return f"""You are a UX research expert. Create a comprehensive interview script.

Cohort: {input_data.get('cohortName', '')}
Research goals: {input_data.get('researchGoals', '')}
Product context: {input_data.get('productDescription', '')}
Interview format: {input_data.get('format', '45-minute semi-structured')}

Return ONLY valid JSON:
{{
  "script": {{
    "intro": "Opening statement text",
    "questions": [
      {{
        "question": "Main question text",
        "followUps": ["Follow-up 1", "Follow-up 2"],
        "tip": "Interviewer tip"
      }}
    ],
    "closing": "Closing statement text"
  }},
  "warnings": ["Potential bias warning or tip"]
}}"""

def get_simulate_prompt(input_data: dict) -> str:
    # Limit to first 4 questions to keep response fast without losing value
    all_questions = input_data.get('questions', [])
    questions = all_questions[:4] if all_questions else []
    num_q = len(questions)
    
    return f"""Simulate {num_q} user interview responses for 2 distinct personas. Be concise.

Cohort: {input_data.get('cohortName', '')}
Product: {input_data.get('productDescription', '')}
Questions: {json.dumps(questions)}

Rules: Exactly 2 personas. Each answer ≤50 words. Each insight ≤15 words. Return ONLY valid JSON:
{{
  "personas": [
    {{
      "name": "Persona name",
      "background": "Role at Company, one sentence",
      "responses": [
        {{
          "question": "question text",
          "answer": "realistic concise answer",
          "insight": "key insight"
        }}
      ]
    }}
  ]
}}"""

def get_wrapup_prompt(input_data: dict) -> str:
    return f"""You are a senior PM synthesizing user interview findings.

Interview context: {input_data.get('productDescription', '')}
Raw notes/responses: {input_data.get('notes', '')}
Simulated data: {json.dumps(input_data.get('simulatedResponses', []))}

Synthesize insights into themes. Return ONLY valid JSON:
{{
  "themes": [
    {{
      "theme": "Theme name",
      "evidence": "Supporting evidence across interviews",
      "quotes": ["Notable quote 1", "Notable quote 2"]
    }}
  ],
  "actionItems": ["Action item 1", "Action item 2", "Action item 3"],
  "recommendations": "Overall strategic recommendation paragraph"
}}"""

def get_explore_prompt(input_data: dict) -> str:
    return f"""You are a product analyst reviewing user feedback.

Product: {input_data.get('productName', 'the product')}
Reviews/Feedback: {input_data.get('reviews', '')}
Time period: {input_data.get('timePeriod', 'recent')}

Analyze sentiment and themes. Return ONLY valid JSON:
{{
  "positiveThemes": [
    {{"theme": "Theme name", "percentage": 45}}
  ],
  "negativeThemes": [
    {{"theme": "Theme name", "percentage": 30}}
  ],
  "sentimentTrend": [
    {{"date": "Jan", "score": 72}},
    {{"date": "Feb", "score": 68}},
    {{"date": "Mar", "score": 75}},
    {{"date": "Apr", "score": 80}},
    {{"date": "May", "score": 78}},
    {{"date": "Jun", "score": 82}}
  ],
  "summary": "2-3 sentence executive summary of the feedback"
}}"""

def get_competitive_prompt(input_data: dict) -> str:
    return f"""You are a competitive intelligence analyst.

Your product: {input_data.get('yourProduct', '')}
Competitors to analyze: {', '.join(input_data.get('competitors', []))}
Your product's key features: {input_data.get('keyFeatures', '')}

Conduct a comprehensive competitive analysis. Return ONLY valid JSON:
{{
  "swot": {{
    "strengths": ["Strength 1", "Strength 2", "Strength 3"],
    "weaknesses": ["Weakness 1", "Weakness 2"],
    "opportunities": ["Opportunity 1", "Opportunity 2"],
    "threats": ["Threat 1", "Threat 2"]
  }},
  "themeComparison": [
    {{"theme": "UX Quality", "yourScore": 8, "competitorAvg": 6}},
    {{"theme": "Pricing", "yourScore": 7, "competitorAvg": 7}},
    {{"theme": "Features", "yourScore": 6, "competitorAvg": 8}},
    {{"theme": "Support", "yourScore": 9, "competitorAvg": 6}}
  ],
  "featureMatrix": [
    {{"feature": "Feature name", "yours": true, "competitor1": false, "competitor2": true}}
  ],
  "sentimentTrends": [
    {{"month": "Jan", "yours": 72, "competitor1": 65, "competitor2": 70}},
    {{"month": "Feb", "yours": 75, "competitor1": 68, "competitor2": 71}},
    {{"month": "Mar", "yours": 78, "competitor1": 70, "competitor2": 73}},
    {{"month": "Apr", "yours": 80, "competitor1": 72, "competitor2": 75}},
    {{"month": "May", "yours": 79, "competitor1": 71, "competitor2": 74}},
    {{"month": "Jun", "yours": 82, "competitor1": 74, "competitor2": 76}}
  ],
  "strategicSummary": "3-4 sentence strategic overview and recommendations"
}}"""

def get_what_next_prompt(input_data: dict) -> str:
    return f"""You are a senior PM prioritizing the product roadmap.

Product description: {input_data.get('productDescription', '')}
Interview insights: {input_data.get('interviewInsights', '')}
App store reviews: {input_data.get('reviews', '')}
Usage data insights: {input_data.get('usageData', '')}

Prioritize the top 5-6 features to build next. Return ONLY valid JSON:
{{
  "features": [
    {{
      "rank": 1,
      "name": "Feature name",
      "priority": "critical",
      "stars": 5,
      "evidence": "Why this is needed (cite sources)",
      "impact": "high",
      "effort": "medium",
      "prdSnippet": "Brief PRD excerpt: user story and acceptance criteria"
    }}
  ],
  "summary": "2-3 sentence strategic rationale for this prioritization"
}}
Note: priority must be one of: critical, high, medium, low. stars 1-5. impact/effort: high/medium/low."""

def get_implementation_prompt(input_data: dict) -> str:
    return f"""You are a technical PM writing an implementation plan.

Feature: {input_data.get('featureName', '')}
PRD snippet: {input_data.get('prdSnippet', '')}
Product context: {input_data.get('productDescription', '')}

Generate a detailed implementation plan. Return ONLY valid JSON:
{{
  "prd": "Full product requirements document in markdown format",
  "uiMock": "ASCII or text description of key UI screens and flows",
  "dataModel": "Database schema and data model description",
  "devTasks": [
    {{"task": "Task description", "hours": 4}}
  ]
}}"""

def get_pmf_prompt(input_data: dict) -> str:
    return f"""You are a PMF (Product-Market Fit) expert.

Product: {input_data.get('productName', '')}
Description: {input_data.get('productDescription', '')}
Target market: {input_data.get('targetMarket', '')}
User feedback summary: {input_data.get('userFeedback', '')}
Retention data: {input_data.get('retentionData', '')}
Competition: {input_data.get('competition', '')}
Growth signals: {input_data.get('growthSignals', '')}

Score this product's PMF across 5 dimensions (0-100 each). Return ONLY valid JSON:
{{
  "score": 72,
  "status": "Approaching PMF",
  "dimensions": {{
    "socialProof": {{"score": 75, "label": "Social Proof & Referrals", "insight": "Explanation"}},
    "problemValidation": {{"score": 80, "label": "Problem Validation", "insight": "Explanation"}},
    "competition": {{"score": 65, "label": "Competitive Differentiation", "insight": "Explanation"}},
    "solutionFit": {{"score": 70, "label": "Solution-Market Fit", "insight": "Explanation"}},
    "riskAssessment": {{"score": 68, "label": "Risk Assessment", "insight": "Explanation"}}
  }},
  "trendSignals": "Positive or negative trend description",
  "verdict": "1-2 sentence PMF verdict",
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"]
}}
Note: overall score is weighted average. status: 'Strong PMF' (>=80), 'Approaching PMF' (60-79), 'Early Stage' (<60)."""

def get_prompt_for_type(gen_type: str, input_data: dict) -> str:
    prompts = {
        'cohort': get_cohort_prompt,
        'plan': get_plan_prompt,
        'simulate': get_simulate_prompt,
        'wrapup': get_wrapup_prompt,
        'explore': get_explore_prompt,
        'competitive': get_competitive_prompt,
        'what-next': get_what_next_prompt,
        'implementation': get_implementation_prompt,
        'pmf-audit': get_pmf_prompt,
    }
    fn = prompts.get(gen_type)
    if not fn:
        raise ValueError(f"Unknown type: {gen_type}")
    return fn(input_data)

# ─── Models ────────────────────────────────────────────────────────────────────
class GenerateRequest(BaseModel):
    type: str
    input: Dict[str, Any]
    format: Optional[str] = None
    depth: Optional[str] = None
    clarifierAnswers: Optional[Dict[str, str]] = None

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    context: Dict[str, Any]
    messages: List[ChatMessage]
    newMessage: str

class CheckContextRequest(BaseModel):
    type: str
    input: Dict[str, Any]

class SuggestCompetitorsRequest(BaseModel):
    appName: str

class SessionCreate(BaseModel):
    user_id: Optional[str] = None
    type: str
    title: str
    inputs: Dict[str, Any] = {}
    outputs: Dict[str, Any] = {}
    share_id: Optional[str] = None

class ConnectionCreate(BaseModel):
    user_id: str
    service: str
    webhook_url: str
    is_active: bool = True

class FeedbackCreate(BaseModel):
    user_id: Optional[str] = None
    rating: int
    comment: Optional[str] = None
    page_path: str

# ─── Generate Endpoint ─────────────────────────────────────────────────────────
# Types that use the fast haiku model (high output volume, lower analysis depth needed)
FAST_TYPES = {"simulate"}

@api_router.post("/generate")
async def generate(req: GenerateRequest):
    try:
        prompt = get_prompt_for_type(req.type, req.input)
        
        if req.clarifierAnswers:
            prompt += f"\n\nAdditional context from clarifications: {json.dumps(req.clarifierAnswers)}"
        
        use_fast = req.type in FAST_TYPES
        result_text = await call_ai(prompt, fast=use_fast)
        result = extract_json(result_text)
        return result
    except ValueError as e:
        logger.error(f"JSON parse error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to parse AI response: {str(e)}")
    except Exception as e:
        logger.error(f"Generate error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ─── Chat Endpoint ─────────────────────────────────────────────────────────────
@api_router.post("/chat")
async def chat(req: ChatRequest):
    try:
        system_prompt = f"""You are Pulse AI, an intelligent product research assistant.

You have full context of the current analysis session:
Type: {req.context.get('type', 'general')}
Inputs: {json.dumps(req.context.get('inputs', {}))}
Outputs: {json.dumps(req.context.get('outputs', {}))}

Use this context to give specific, actionable answers. Be concise but thorough.
Focus on product management insights and actionable recommendations."""
        
        # Build conversation history
        history = [{"role": m.role, "content": m.content} for m in req.messages]
        
        chat_session = LlmChat(
            api_key=AI_API_KEY,
            session_id=str(uuid.uuid4()),
            system_message=system_prompt,
            initial_messages=[{"role": "system", "content": system_prompt}] + history
        ).with_model(AI_PROVIDER, AI_MODEL)
        
        response = await chat_session.send_message(UserMessage(text=req.newMessage))
        return {"response": response}
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ─── Check Context Endpoint ────────────────────────────────────────────────────
@api_router.post("/check-context")
async def check_context(req: CheckContextRequest):
    try:
        # Check if input has enough content
        total_chars = sum(len(str(v)) for v in req.input.values() if v)
        
        if total_chars < 50:
            # Very sparse input - ask clarifying questions
            type_questions = {
                'cohort': [
                    "What problem does your product solve?",
                    "Who are your primary target users?",
                    "What stage is your product (pre-launch, growth, mature)?"
                ],
                'plan': [
                    "What are the key questions you need answered from this interview?",
                    "What decisions will this research inform?",
                    "How long will the interview be?"
                ],
                'explore': [
                    "What specific aspect of feedback are you most concerned about?",
                    "What time period does this feedback cover?",
                    "What would a positive outcome look like for your product?"
                ],
                'competitive': [
                    "What are your product's key differentiators?",
                    "Which market segment are you competing in?"
                ],
                'what-next': [
                    "What is your product's current growth stage?",
                    "What is your team's engineering capacity?",
                    "What is your primary business metric right now?"
                ],
                'pmf-audit': [
                    "What percentage of users would be 'very disappointed' if your product disappeared?",
                    "What is your monthly user retention rate?",
                    "How do most new users discover your product?"
                ]
            }
            questions = type_questions.get(req.type, ["Please provide more context about your product."])
            return {"sufficient": False, "clarifierQuestions": questions}
        
        return {"sufficient": True}
    except Exception as e:
        logger.error(f"Check context error: {e}")
        return {"sufficient": True}  # Default to sufficient on error

# ─── Suggest Competitors Endpoint ─────────────────────────────────────────────
@api_router.post("/suggest-competitors")
async def suggest_competitors(req: SuggestCompetitorsRequest):
    try:
        result_text = await call_ai(
            f"""List 5-8 direct competitors or similar apps to "{req.appName}".
Return ONLY valid JSON: {{"competitors": ["App1", "App2", "App3"]}}"""
        )
        result = extract_json(result_text)
        return result
    except Exception as e:
        logger.error(f"Suggest competitors error: {e}")
        return {"competitors": []}

# ─── Sessions Endpoints ────────────────────────────────────────────────────────
@api_router.get("/sessions")
async def get_sessions(user_id: str = Query(...)):
    try:
        sessions = await db.sessions.find(
            {"user_id": user_id}, {"_id": 0}
        ).sort("created_at", -1).to_list(100)
        return sessions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/sessions")
async def create_session(session: SessionCreate):
    try:
        doc = session.model_dump()
        doc['id'] = str(uuid.uuid4())
        doc['created_at'] = datetime.now(timezone.utc).isoformat()
        await db.sessions.insert_one({**doc, '_id': doc['id']})
        # Return without _id
        result = {k: v for k, v in doc.items()}
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/sessions/{session_id}")
async def get_session(session_id: str):
    try:
        session = await db.sessions.find_one({"id": session_id}, {"_id": 0})
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        return session
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.delete("/sessions/{session_id}")
async def delete_session(session_id: str):
    try:
        result = await db.sessions.delete_one({"id": session_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Session not found")
        return {"success": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/sessions/{session_id}/share")
async def share_session(session_id: str):
    try:
        share_id = ''.join(random.choices(string.ascii_letters + string.digits, k=8))
        result = await db.sessions.update_one(
            {"id": session_id},
            {"$set": {"share_id": share_id}}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Session not found")
        base_url = os.environ.get('FRONTEND_URL', '')
        return {"shareUrl": f"{base_url}/shared/{share_id}", "shareId": share_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/shared/{share_id}")
async def get_shared_session(share_id: str):
    try:
        session = await db.sessions.find_one({"share_id": share_id}, {"_id": 0})
        if not session:
            raise HTTPException(status_code=404, detail="Shared session not found")
        return session
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── Connections Endpoints ─────────────────────────────────────────────────────
@api_router.get("/connections")
async def get_connections(user_id: str = Query(...)):
    try:
        connections = await db.connections.find(
            {"user_id": user_id}, {"_id": 0}
        ).to_list(10)
        return connections
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/connections")
async def create_connection(connection: ConnectionCreate):
    try:
        # Check if connection for this service exists
        existing = await db.connections.find_one({
            "user_id": connection.user_id,
            "service": connection.service
        })
        
        doc = connection.model_dump()
        doc['id'] = str(uuid.uuid4())
        doc['created_at'] = datetime.now(timezone.utc).isoformat()
        
        if existing:
            await db.connections.update_one(
                {"user_id": connection.user_id, "service": connection.service},
                {"$set": doc}
            )
        else:
            await db.connections.insert_one({**doc, '_id': doc['id']})
        
        return doc
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.delete("/connections/{connection_id}")
async def delete_connection(connection_id: str):
    try:
        result = await db.connections.delete_one({"id": connection_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Connection not found")
        return {"success": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/connections/{connection_id}/test")
async def test_connection(connection_id: str):
    try:
        import httpx
        connection = await db.connections.find_one({"id": connection_id}, {"_id": 0})
        if not connection:
            raise HTTPException(status_code=404, detail="Connection not found")
        
        webhook_url = connection.get('webhook_url', '')
        service = connection.get('service', '')
        
        payload = {
            "text": f"✅ Pulse {service.capitalize()} integration test successful! Your webhook is connected.",
            "source": "Pulse AI"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(webhook_url, json=payload, timeout=10)
            if response.status_code < 400:
                return {"success": True, "message": "Test payload sent successfully"}
            else:
                return {"success": False, "message": f"Webhook returned {response.status_code}"}
    except httpx.TimeoutException:
        return {"success": False, "message": "Webhook timed out"}
    except Exception as e:
        logger.error(f"Test connection error: {e}")
        return {"success": False, "message": str(e)}

class SendMessageRequest(BaseModel):
    message: str

@api_router.post("/connections/{connection_id}/send")
async def send_to_connection(connection_id: str, req: SendMessageRequest):
    try:
        import httpx
        connection = await db.connections.find_one({"id": connection_id}, {"_id": 0})
        if not connection:
            raise HTTPException(status_code=404, detail="Connection not found")
        
        webhook_url = connection.get('webhook_url', '')
        service = connection.get('service', '')
        
        if service == 'slack':
            payload = {
                "text": req.message,
                "username": "Pulse AI",
                "icon_emoji": ":zap:"
            }
        else:
            payload = {"text": req.message}
        
        async with httpx.AsyncClient() as client:
            response = await client.post(webhook_url, json=payload, timeout=10)
            if response.status_code < 400:
                return {"success": True, "message": "Message sent successfully"}
            else:
                return {"success": False, "message": f"Webhook returned {response.status_code}"}
    except httpx.TimeoutException:
        return {"success": False, "message": "Webhook timed out"}
    except Exception as e:
        logger.error(f"Send to connection error: {e}")
        return {"success": False, "message": str(e)}

# ─── Feedback Endpoint ─────────────────────────────────────────────────────────
@api_router.post("/feedback")
async def create_feedback(feedback: FeedbackCreate):
    try:
        doc = feedback.model_dump()
        doc['id'] = str(uuid.uuid4())
        doc['created_at'] = datetime.now(timezone.utc).isoformat()
        await db.user_feedback.insert_one({**doc, '_id': doc['id']})
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── Voice OS (Smallest.ai) Endpoints ──────────────────────────────────────────

SMALLEST_AI_KEY = os.environ.get('SMALLEST_AI_API_KEY', '')
SMALLEST_AI_AGENT_ID = os.environ.get('SMALLEST_AI_AGENT_ID', '69e0cfdac860313d26c58278')
SMALLEST_AI_BASE = "https://api.smallest.ai/atoms/v1"

class VoiceContact(BaseModel):
    name: str
    phone: str

class CreateVoiceCampaignRequest(BaseModel):
    user_id: Optional[str] = None
    campaign_name: str
    company_name: str
    campaign_topic: Optional[str] = None  # The qualifying question topic
    contacts: List[VoiceContact]
    phone_number_id: Optional[str] = None  # Smallest.ai phone number ID

def build_contacts_csv(contacts: List[VoiceContact], company_name: str = "", campaign_topic: str = "") -> str:
    """
    Generate CSV in format expected by Smallest.ai:
    firstName,lastName,phoneNumber,company_name,campaign_topic
    
    Extra columns become runtime variables available as {{company_name}}, {{campaign_topic}} in the agent prompt.
    """
    lines = ["firstName,lastName,phoneNumber,company_name,campaign_topic"]
    # Sanitize company name and topic for CSV
    safe_company = company_name.replace('"', '').replace(',', '')
    safe_topic = campaign_topic.replace('"', '').replace(',', '')
    
    for c in contacts:
        # Split name into first/last
        parts = c.name.strip().split(' ', 1)
        first_name = parts[0].replace('"', '').replace(',', '')
        last_name = parts[1].replace('"', '').replace(',', '') if len(parts) > 1 else ''
        phone = c.phone.strip()
        lines.append(f'{first_name},{last_name},{phone},{safe_company},{safe_topic}')
    return "\n".join(lines)

async def get_first_phone_number_id(headers: dict) -> Optional[str]:
    """Fetch the first available phone number ID from Smallest.ai."""
    import httpx
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(
                f"{SMALLEST_AI_BASE}/product/phone-numbers",
                headers=headers
            )
            if resp.status_code == 200:
                data = resp.json().get('data', [])
                if data:
                    # Prefer active ones
                    active = [p for p in data if p.get('isActive')]
                    return (active[0] if active else data[0]).get('_id')
    except Exception as e:
        logger.error(f"get_phone_numbers error: {e}")
    return None

@api_router.get("/voice/phone-numbers")
async def get_voice_phone_numbers():
    """Fetch available phone numbers from Smallest.ai account."""
    try:
        import httpx
        headers = {"Authorization": f"Bearer {SMALLEST_AI_KEY}"}
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(
                f"{SMALLEST_AI_BASE}/product/phone-numbers",
                headers=headers
            )
            if resp.status_code == 200:
                return resp.json()
            return {"status": False, "data": [], "error": resp.text}
    except Exception as e:
        logger.error(f"get phone numbers error: {e}")
        return {"status": False, "data": [], "error": str(e)}

@api_router.post("/voice/campaigns")
async def create_voice_campaign(req: CreateVoiceCampaignRequest):
    """
    Create audience + campaign on Smallest.ai using the exact SDK flow:
    0. Patch agent defaultVariables with company_name + campaign_topic (KEY FIX)
    1. Build CSV (firstName,lastName,phoneNumber format)
    2. Upload as multipart to create audience
    3. Get phone number ID (auto or from request)
    4. Create campaign with phoneNumberIds
    5. Start campaign
    """
    try:
        import httpx

        headers = {"Authorization": f"Bearer {SMALLEST_AI_KEY}"}
        campaign_topic = req.campaign_topic or req.campaign_name

        # Step 0a: Get phone number ID if not provided
        phone_number_id = req.phone_number_id
        if not phone_number_id:
            phone_number_id = await get_first_phone_number_id(headers)
            if not phone_number_id:
                raise HTTPException(
                    status_code=400,
                    detail="No phone number configured in your Smallest.ai account. Please add a phone number at atoms.smallest.ai/dashboard."
                )

        # Step 0b: Try to update agent defaultVariables via draft (handles versioned agents)
        # Primary variable injection: via CSV columns (company_name, campaign_topic per row)
        # Secondary: try direct PATCH, fallback to draft if versioning is enabled
        agent_vars_payload = {
            "defaultVariables": {
                "company_name": req.company_name,
                "campaign_topic": campaign_topic,
                "contact_name": ""
            }
        }
        async with httpx.AsyncClient(timeout=15) as var_client:
            var_resp = await var_client.patch(
                f"{SMALLEST_AI_BASE}/agent/{SMALLEST_AI_AGENT_ID}",
                headers={**headers, "Content-Type": "application/json"},
                json=agent_vars_payload
            )
            if var_resp.status_code not in (200, 201):
                # Agent has versioning - try draft approach
                draft_resp = await var_client.post(
                    f"{SMALLEST_AI_BASE}/agent/{SMALLEST_AI_AGENT_ID}/drafts",
                    headers={**headers, "Content-Type": "application/json"},
                    json=agent_vars_payload
                )
                if draft_resp.status_code in (200, 201):
                    draft_data = draft_resp.json().get('data', {})
                    draft_id = draft_data.get('_id') or draft_data.get('draftId')
                    if draft_id:
                        # Publish the draft
                        await var_client.post(
                            f"{SMALLEST_AI_BASE}/agent/{SMALLEST_AI_AGENT_ID}/drafts/{draft_id}/publish",
                            headers=headers
                        )
                        logger.info(f"Agent variables updated via draft: company='{req.company_name}', topic='{campaign_topic}'")
                    else:
                        logger.warning(f"Draft created but no draft ID returned: {draft_resp.text[:200]}")
                else:
                    logger.warning(f"Could not update agent variables via draft: {draft_resp.text[:200]}")
                    # Variables will be injected via CSV columns instead
            else:
                logger.info(f"Agent variables updated directly: company='{req.company_name}', topic='{campaign_topic}'")

        # Step 1: Build CSV with variables as extra columns (company_name, campaign_topic)
        # Smallest.ai maps extra CSV columns → agent runtime variables {{company_name}}, {{campaign_topic}}
        csv_content = build_contacts_csv(req.contacts, company_name=req.company_name, campaign_topic=campaign_topic)
        csv_bytes = csv_content.encode('utf-8')
        logger.info(f"Creating audience with {len(req.contacts)} contacts. CSV:\n{csv_content[:300]}")

        async with httpx.AsyncClient(timeout=60) as client:
            # Step 2: Create audience via multipart upload (SDK-compatible format)
            audience_resp = await client.post(
                f"{SMALLEST_AI_BASE}/audience",
                headers=headers,
                data={
                    "name": f"{req.campaign_name}_audience",
                    "phoneNumberColumnName": "phoneNumber",  # MUST match CSV header
                    "identifierColumnName": "firstName",     # MUST match CSV header
                    "description": f"Audience for {req.campaign_name} - {req.company_name}",
                },
                files={"file": ("contacts.csv", csv_bytes, "text/csv")}
            )

            logger.info(f"Audience creation response: {audience_resp.status_code} - {audience_resp.text[:300]}")

            if audience_resp.status_code not in (200, 201):
                raise HTTPException(
                    status_code=502,
                    detail=f"Failed to create audience on Smallest.ai: {audience_resp.text}"
                )

            audience_data = audience_resp.json()
            audience_id = audience_data.get('data', {}).get('_id')
            if not audience_id:
                raise HTTPException(status_code=502, detail=f"No audience ID in response: {audience_data}")

            # Step 3: Create campaign WITH phoneNumberIds (critical missing field!)
            campaign_payload = {
                "name": req.campaign_name,
                "agentId": SMALLEST_AI_AGENT_ID,
                "audienceId": audience_id,
                "phoneNumberIds": [phone_number_id],  # This was missing before!
                "description": f"Outreach campaign for {req.company_name}",
                "maxRetries": 2,
                "retryDelay": 15,
            }
            logger.info(f"Creating campaign with payload: {campaign_payload}")

            campaign_resp = await client.post(
                f"{SMALLEST_AI_BASE}/campaign",
                headers={**headers, "Content-Type": "application/json"},
                json=campaign_payload
            )

            logger.info(f"Campaign creation response: {campaign_resp.status_code} - {campaign_resp.text[:300]}")

            if campaign_resp.status_code not in (200, 201):
                raise HTTPException(
                    status_code=502,
                    detail=f"Failed to create campaign on Smallest.ai: {campaign_resp.text}"
                )

            campaign_data = campaign_resp.json()
            smallest_campaign_id = campaign_data.get('data', {}).get('_id')
            if not smallest_campaign_id:
                raise HTTPException(status_code=502, detail=f"No campaign ID in response: {campaign_data}")

            # Step 4: Start campaign
            start_resp = await client.post(
                f"{SMALLEST_AI_BASE}/campaign/{smallest_campaign_id}/start",
                headers=headers
            )
            logger.info(f"Campaign start response: {start_resp.status_code} - {start_resp.text[:200]}")
            started = start_resp.status_code in (200, 201, 202)

        # Save to MongoDB
        doc = {
            "id": str(uuid.uuid4()),
            "user_id": req.user_id,
            "campaign_name": req.campaign_name,
            "company_name": req.company_name,
            "campaign_topic": campaign_topic,
            "smallest_campaign_id": smallest_campaign_id,
            "smallest_audience_id": audience_id,
            "phone_number_id": phone_number_id,
            "contacts_count": len(req.contacts),
            "status": "running" if started else "created",
            "contacts": [{"name": c.name, "phone": c.phone} for c in req.contacts],
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.voice_campaigns.insert_one({**doc, "_id": doc["id"]})

        return {
            "success": True,
            "campaign_id": doc["id"],
            "smallest_campaign_id": smallest_campaign_id,
            "status": doc["status"],
            "contacts_count": len(req.contacts),
            "phone_number_id": phone_number_id,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Create voice campaign error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/voice/campaigns")
async def get_voice_campaigns(user_id: Optional[str] = Query(None)):
    """List all voice campaigns."""
    try:
        query = {}
        if user_id:
            query["user_id"] = user_id
        campaigns = await db.voice_campaigns.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
        return {"campaigns": campaigns}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/voice/campaigns/{campaign_id}")
async def get_voice_campaign(campaign_id: str):
    """Get single campaign details."""
    try:
        campaign = await db.voice_campaigns.find_one({"id": campaign_id}, {"_id": 0})
        if not campaign:
            raise HTTPException(status_code=404, detail="Campaign not found")
        return campaign
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/voice/analytics")
async def get_voice_analytics(campaign_id: Optional[str] = Query(None)):
    """
    Get call analytics for voice campaigns.
    Fetches live data from Smallest.ai conversation logs.
    """
    try:
        import httpx

        # Get our campaigns
        query = {}
        if campaign_id:
            query["id"] = campaign_id

        campaigns = await db.voice_campaigns.find(query, {"_id": 0}).to_list(100)
        if not campaigns:
            return {"campaigns": [], "calls": [], "summary": {}}

        # Collect smallest campaign IDs
        smallest_ids = [c.get("smallest_campaign_id") for c in campaigns if c.get("smallest_campaign_id")]
        campaign_map = {c.get("smallest_campaign_id"): c for c in campaigns}

        calls = []
        if smallest_ids:
            headers = {"Authorization": f"Bearer {SMALLEST_AI_KEY}"}
            campaign_ids_str = ",".join(smallest_ids)

            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.get(
                    f"{SMALLEST_AI_BASE}/conversation",
                    headers=headers,
                    params={
                        "campaignIds": campaign_ids_str,
                        "limit": 200,
                        "page": 1,
                        "callTypes": "telephony_outbound"
                    }
                )

                if resp.status_code == 200:
                    data = resp.json().get("data", {})
                    raw_logs = data.get("logs", [])

                    for log in raw_logs:
                        # Map smallest campaign ID back to our campaign
                        # Note: smallest.ai logs don't directly expose campaignId in the log object
                        # We enrich with what we have
                        disposition = log.get("dispositionMetrics", {})
                        intent = "unclear"
                        if disposition:
                            interested_val = str(disposition.get("interested", "")).lower()
                            if interested_val in ("yes", "true", "1", "interested"):
                                intent = "interested"
                            elif interested_val in ("no", "false", "0", "not_interested", "not interested"):
                                intent = "not_interested"

                        calls.append({
                            "call_id": log.get("callId"),
                            "status": log.get("status"),
                            "duration": log.get("duration", 0),
                            "phone": log.get("to"),
                            "from_number": log.get("from"),
                            "recording_url": log.get("recordingUrl"),
                            "disconnect_reason": log.get("disconnectionReason"),
                            "intent": intent,
                            "disposition_metrics": disposition,
                            "created_at": log.get("createdAt"),
                            "agent_name": log.get("agentName"),
                            "retry_count": log.get("retryCount", 0),
                        })

        # Compute summary
        total = len(calls)
        interested = sum(1 for c in calls if c["intent"] == "interested")
        not_interested = sum(1 for c in calls if c["intent"] == "not_interested")
        unclear = sum(1 for c in calls if c["intent"] == "unclear")
        completed = sum(1 for c in calls if c["status"] == "completed")
        failed = sum(1 for c in calls if c["status"] in ("failed", "no_answer", "busy"))
        avg_duration = sum(c["duration"] for c in calls) / total if total > 0 else 0

        return {
            "campaigns": campaigns,
            "calls": calls,
            "summary": {
                "total": total,
                "completed": completed,
                "failed": failed,
                "interested": interested,
                "not_interested": not_interested,
                "unclear": unclear,
                "avg_duration": round(avg_duration),
                "interested_pct": round(interested / completed * 100) if completed > 0 else 0,
                "connect_rate": round(completed / total * 100) if total > 0 else 0,
            }
        }

    except Exception as e:
        logger.error(f"Voice analytics error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/voice/calls/{call_id}/transcript")
async def get_call_transcript(call_id: str):
    """Get full transcript for a specific call."""
    try:
        import httpx
        headers = {"Authorization": f"Bearer {SMALLEST_AI_KEY}"}

        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.post(
                f"{SMALLEST_AI_BASE}/conversation/search",
                headers={**headers, "Content-Type": "application/json"},
                json={"callIds": [call_id]}
            )
            if resp.status_code == 200:
                data = resp.json().get("data", {})
                logs = data.get("logs", [])
                if logs:
                    return {"transcript": logs[0]}
            return {"transcript": None}
    except Exception as e:
        logger.error(f"Get transcript error: {e}")
        return {"transcript": None}


# ─── Health Check ──────────────────────────────────────────────────────────────
@api_router.get("/")
async def root():
    return {"message": "Pulse API running", "status": "ok"}

@api_router.get("/health")
async def health():
    return {"status": "healthy", "model": AI_MODEL}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
