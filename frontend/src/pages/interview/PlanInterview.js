import React, { useState } from 'react';
import axios from 'axios';
import { ClipboardList, AlertTriangle, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import AnalysisProgressBar from '@/components/AnalysisProgressBar';
import { CopyButton } from '@/components/CopyButton';
import SendToSlack from '@/components/SendToSlack';
import { useInterviewCopilot } from '@/contexts/InterviewCopilotContext';
import { useSessionSaver } from '@/hooks/useSessionSaver';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function PlanInterview() {
  const { state, updateInputs, setOutputs, setActiveTab } = useInterviewCopilot();
  const [loading, setLoading] = useState(false);
  const { saveSession } = useSessionSaver();
  const { toast } = useToast();

  const inputs = state.planInputs;
  const outputs = state.planOutputs;
  const hasRequiredInput = inputs.cohortName.trim().length > 2 && inputs.researchGoals.trim().length > 5;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/generate`, {
        type: 'plan',
        input: inputs,
      });
      setOutputs('plan', res.data);
      const questions = res.data.script?.questions?.map(q => q.question) || [];
      updateInputs('simulate', { questions, cohortName: inputs.cohortName });
      await saveSession('plan', inputs, res.data);
      toast({ title: 'Interview script ready!', description: `${questions.length} questions generated.` });
    } catch (e) {
      toast({ title: 'Error', description: e.response?.data?.detail || 'Failed to generate script.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const getSlackContent = () => {
    if (!outputs?.script) return '';
    const qs = outputs.script.questions?.map((q, i) => `${i + 1}. ${q.question}`).join('\n') || '';
    return `*Pulse — Interview Script for ${inputs.cohortName}*\n\n*Intro:* ${outputs.script.intro || ''}\n\n*Questions:*\n${qs}\n\n*Closing:* ${outputs.script.closing || ''}`;
  };

  return (
    <div className="space-y-5">
      <div className="section-output">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-primary" /> Interview Details
        </h3>
        <div className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Cohort Name *</Label>
            <Input
              placeholder="e.g., Power Users at SaaS Companies"
              value={inputs.cohortName}
              onChange={e => updateInputs('plan', { cohortName: e.target.value })}
              className="text-sm"
              data-testid="plan-cohort-name"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Research Goals *</Label>
            <Textarea
              placeholder="What specific questions do you need answered?"
              value={inputs.researchGoals}
              onChange={e => updateInputs('plan', { researchGoals: e.target.value })}
              className="min-h-[70px] text-sm resize-none"
              data-testid="plan-research-goals"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Product Description</Label>
            <Textarea
              placeholder="Brief description of your product..."
              value={inputs.productDescription}
              onChange={e => updateInputs('plan', { productDescription: e.target.value })}
              className="min-h-[60px] text-sm resize-none"
              data-testid="plan-product-desc"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Format</Label>
            <Input
              placeholder="e.g., 45-minute semi-structured"
              value={inputs.format}
              onChange={e => updateInputs('plan', { format: e.target.value })}
              className="text-sm"
              data-testid="plan-format"
            />
          </div>
          <Button
            onClick={handleGenerate}
            disabled={loading || !hasRequiredInput}
            className="w-full"
            data-testid="plan-generate-btn"
          >
            {loading ? 'Writing script...' : 'Generate Interview Script'}
          </Button>
        </div>
      </div>

      {loading && (
        <AnalysisProgressBar
          messages={['Reviewing cohort profile...', 'Structuring question flow...', 'Writing follow-ups...', 'Adding interviewer tips...']}
        />
      )}

      {outputs && !loading && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Interview Script</h3>
            <div className="flex items-center gap-2">
              <SendToSlack getContent={getSlackContent} />
              <CopyButton text={JSON.stringify(outputs.script, null, 2)} />
              <Button size="sm" variant="outline" onClick={() => setActiveTab('simulate')} className="text-xs h-7">
                Simulate <ChevronRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          </div>

          {outputs.warnings?.length > 0 && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" /> Interviewer Warnings
              </p>
              <ul className="space-y-1">
                {outputs.warnings.map((w, i) => (
                  <li key={i} className="text-xs text-amber-600 dark:text-amber-300">{w}</li>
                ))}
              </ul>
            </div>
          )}

          {outputs.script && (
            <Card>
              <CardContent className="p-4 space-y-4">
                {outputs.script.intro && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">INTRO</p>
                    <p className="text-sm bg-muted/40 rounded p-3 italic">{outputs.script.intro}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2.5">QUESTIONS</p>
                  <div className="space-y-3">
                    {outputs.script.questions?.map((q, i) => (
                      <div key={i} className="border border-border rounded-lg p-3">
                        <p className="text-sm font-medium text-foreground mb-2">
                          <span className="text-primary mr-1.5">{i + 1}.</span>{q.question}
                        </p>
                        {q.followUps?.length > 0 && (
                          <div className="ml-3 mb-2">
                            {q.followUps.map((f, fi) => (
                              <p key={fi} className="text-xs text-muted-foreground mb-1">↳ {f}</p>
                            ))}
                          </div>
                        )}
                        {q.tip && (
                          <p className="text-xs bg-primary/5 text-primary border border-primary/15 rounded px-2.5 py-1.5 mt-1.5">
                            💡 Tip: {q.tip}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {outputs.script.closing && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">CLOSING</p>
                    <p className="text-sm bg-muted/40 rounded p-3 italic">{outputs.script.closing}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
