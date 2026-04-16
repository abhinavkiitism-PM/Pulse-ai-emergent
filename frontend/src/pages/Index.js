import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, MessageSquare, Search, Lightbulb, Rocket,
  Check, Zap, Star, Clock, Users, BarChart3, TrendingUp,
  ChevronRight, Shield, Lock, Globe, Sparkles, Phone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import PulseLogo from '@/components/PulseLogo';

/* ─── Marquee (infinite scroll) ─────────────────────────────────────── */
const COMPANIES = [
  'Notion', 'Linear', 'Figma', 'Stripe', 'Vercel', 'Loom',
  'Intercom', 'Framer', 'Retool', 'Clerk', 'Resend', 'Railway',
];

function Marquee() {
  return (
    <div className="relative overflow-hidden py-3">
      <div className="flex gap-12 animate-marquee whitespace-nowrap">
        {[...COMPANIES, ...COMPANIES].map((c, i) => (
          <span key={i} className="text-sm font-semibold text-white/30 tracking-widest uppercase">{c}</span>
        ))}
      </div>
    </div>
  );
}

/* ─── Feature Tab data ───────────────────────────────────────────────── */
const FEATURE_TABS = [
  {
    id: 'interview',
    icon: MessageSquare,
    label: 'Interview Copilot',
    headline: 'Plan, run & synthesize interviews end-to-end',
    description:
      'Identify the right cohorts to talk to, generate a tailored interview script, simulate realistic personas, and synthesize findings into themes — all in four seamless steps.',
    bullets: ['AI cohort finder with recruitment signals', 'Full interview script with follow-up questions', 'Persona simulation before real interviews', 'Theme synthesis + action items'],
    preview: <InterviewPreview />,
  },
  {
    id: 'explore',
    icon: Search,
    label: 'Explore',
    headline: 'Extract signal from reviews and competitors',
    description:
      'Drop in app store reviews or raw feedback and get sentiment themes, trend charts, and competitive SWOT analysis in seconds.',
    bullets: ['Positive & negative theme extraction', 'Sentiment trend line charts', 'Competitive SWOT generation', 'Feature matrix comparison'],
    preview: <ExplorePreview />,
  },
  {
    id: 'whatnext',
    icon: Lightbulb,
    label: "What's Next",
    headline: 'Rank features with AI-backed evidence',
    description:
      'Feed in interviews, reviews, and usage data. Pulse ranks your next features by priority, attaches evidence, and generates a PRD snippet and dev task list for each.',
    bullets: ['Evidence-backed feature ranking', '★★★★★ priority scoring', 'Auto-generated PRD snippets', 'Dev task estimates'],
    preview: <WhatNextPreview />,
  },
  {
    id: 'pmf',
    icon: Rocket,
    label: 'PMF Audit',
    headline: 'Quantify product-market fit in one run',
    description:
      'Answer 7 questions about your product and get a 0–100 PMF score across 5 dimensions: social proof, problem validation, competitive differentiation, solution fit, and risk.',
    bullets: ['0–100 composite PMF score', '5-dimension breakdown bars', 'Trend signal analysis', 'Actionable recommendations'],
    preview: <PmfPreview />,
  },
];

/* ─── Preview components ─────────────────────────────────────────────── */
function InterviewPreview() {
  return (
    <div className="bg-[#0d1117] rounded-2xl border border-white/10 p-5 space-y-3 font-mono text-xs">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <span className="ml-2 text-white/30 text-[10px]">Interview Copilot — Cohort Finder</span>
      </div>
      {[{name:'Power Users at B2B SaaS', tag:'High value', color:'bg-teal-400/20 text-teal-300 border-teal-400/30'},
        {name:'Churned Users (30–90 days)', tag:'At risk', color:'bg-red-400/20 text-red-300 border-red-400/30'},
        {name:'New Signups (0–14 days)', tag:'Onboarding', color:'bg-blue-400/20 text-blue-300 border-blue-400/30'}]
        .map((c,i) => (
        <div key={i} className="bg-white/5 border border-white/10 rounded-lg p-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-white/80 font-sans font-medium text-[11px]">{c.name}</span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full border font-sans ${c.color}`}>{c.tag}</span>
          </div>
          <div className="flex gap-1 flex-wrap">
            {['LinkedIn', 'Typeform', 'Slack'].map(s => (
              <span key={s} className="text-[9px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-white/40 font-sans">{s}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ExplorePreview() {
  const bars = [{label:'Ease of use', pct:78, col:'bg-teal-400'},{label:'Speed',pct:65,col:'bg-teal-400'},{label:'Onboarding',pct:42,col:'bg-red-400'},{label:'Pricing',pct:35,col:'bg-red-400'}];
  return (
    <div className="bg-[#0d1117] rounded-2xl border border-white/10 p-5 font-mono text-xs">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <span className="ml-2 text-white/30 text-[10px]">Explore — Review Analysis</span>
      </div>
      <div className="mb-4 p-3 bg-white/5 rounded-lg border border-white/10">
        <p className="text-white/50 text-[10px] font-sans mb-1">Sentiment score</p>
        <p className="text-3xl font-bold text-teal-400 font-sans">74 <span className="text-sm text-white/30">/100</span></p>
      </div>
      <div className="space-y-2.5">
        {bars.map(b => (
          <div key={b.label}>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-white/60 font-sans">{b.label}</span>
              <span className="text-white/40 font-sans">{b.pct}%</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-1.5">
              <div className={`h-1.5 rounded-full ${b.col}`} style={{width:`${b.pct}%`}} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WhatNextPreview() {
  const features = [
    {rank:1, name:'Team workload view', priority:'Critical', stars:5, impact:'High'},
    {rank:2, name:'Sprint calendar', priority:'High', stars:4, impact:'High'},
    {rank:3, name:'Confluence integration', priority:'Medium', stars:3, impact:'Med'},
  ];
  return (
    <div className="bg-[#0d1117] rounded-2xl border border-white/10 p-5 font-mono text-xs">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <span className="ml-2 text-white/30 text-[10px]">What's Next — Feature Prioritization</span>
      </div>
      <div className="space-y-2">
        {features.map(f => (
          <div key={f.rank} className="bg-white/5 border border-white/10 rounded-lg p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-white/20 font-bold text-base font-sans w-5">#{f.rank}</span>
              <div>
                <p className="text-white/80 font-sans font-medium text-[11px]">{f.name}</p>
                <div className="flex gap-0.5 mt-0.5">
                  {[1,2,3,4,5].map(s => <span key={s} className={`text-[10px] ${s<=f.stars?'text-amber-400':'text-white/20'}`}>★</span>)}
                </div>
              </div>
            </div>
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full border font-sans ${
              f.priority==='Critical'?'bg-red-400/20 text-red-300 border-red-400/30':
              f.priority==='High'?'bg-orange-400/20 text-orange-300 border-orange-400/30':
              'bg-yellow-400/20 text-yellow-300 border-yellow-400/30'}`}>{f.priority}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PmfPreview() {
  const dims = [
    {label:'Social Proof', score:82},
    {label:'Problem Validation', score:75},
    {label:'Competitive Diff.', score:61},
    {label:'Solution Fit', score:78},
    {label:'Risk Assessment', score:69},
  ];
  return (
    <div className="bg-[#0d1117] rounded-2xl border border-white/10 p-5 font-mono text-xs">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <span className="ml-2 text-white/30 text-[10px]">PMF Audit — Score</span>
      </div>
      <div className="flex items-center justify-center mb-4">
        <div className="text-center">
          <p className="text-5xl font-bold text-teal-400 font-sans">73</p>
          <p className="text-white/40 text-[10px] font-sans mt-0.5">Approaching PMF</p>
        </div>
      </div>
      <div className="space-y-2">
        {dims.map(d => (
          <div key={d.label}>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-white/60 font-sans">{d.label}</span>
              <span className={`font-sans font-bold ${d.score>=80?'text-green-400':d.score>=60?'text-yellow-400':'text-red-400'}`}>{d.score}</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-1">
              <div className={`h-1 rounded-full ${d.score>=80?'bg-green-400':d.score>=60?'bg-yellow-400':'bg-red-400'}`} style={{width:`${d.score}%`}} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────── */
export default function Index() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentTab = FEATURE_TABS[activeTab];

  return (
    <div className="min-h-screen bg-[#060b10] text-white overflow-x-hidden">

      {/* ── Navbar ────────────────────────────────────────────────────── */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-[#060b10]/95 backdrop-blur-md border-b border-white/8 shadow-xl shadow-black/30' : 'bg-transparent'
      }`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PulseLogo size="sm" />
            <span className="text-base font-bold text-white tracking-tight">Pulse</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'How it works', 'Pricing'].map(item => (
              <button key={item} className="text-sm text-white/60 hover:text-white transition-colors">{item}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/auth')} className="text-sm text-white/70 hover:text-white transition-colors px-3 py-1.5">Sign In</button>
            <button
              onClick={() => navigate('/auth')}
              className="text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white px-4 py-2 rounded-lg transition-colors"
              data-testid="nav-get-started"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-6 pt-16 pb-24 overflow-hidden">
        {/* Glow orbs */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-blue-600/8 blur-[100px] pointer-events-none" />

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/25 text-teal-400 text-xs font-medium px-3.5 py-1.5 rounded-full mb-8">
          <Sparkles className="h-3.5 w-3.5" />
          Powered by Claude AI
        </div>

        {/* Headline */}
        <h1 className="text-center font-bold leading-[1.05] tracking-tight mb-6 max-w-4xl">
          <span className="block text-5xl md:text-7xl text-white">Product decisions</span>
          <span className="block text-5xl md:text-7xl text-teal-400 mt-1">at the speed of insight</span>
        </h1>

        {/* Sub */}
        <p className="text-center text-lg md:text-xl text-white/55 max-w-2xl mb-10 leading-relaxed">
          Pulse turns raw user feedback into actionable roadmap decisions —
          interviews, reviews, priorities, PMF — in under 10 minutes.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <button
            onClick={() => navigate('/auth')}
            className="group flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-white font-semibold text-base px-7 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/25 hover:shadow-teal-400/30 hover:scale-[1.02]"
            data-testid="hero-get-started"
          >
            Start for free
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
          <button
            onClick={() => navigate('/auth')}
            className="flex items-center gap-2 bg-white/8 hover:bg-white/12 border border-white/15 text-white/80 hover:text-white font-medium text-base px-7 py-3.5 rounded-xl transition-all duration-200"
          >
            See a demo
          </button>
        </div>

        {/* Social proof micro */}
        <div className="flex items-center gap-3 mt-10">
          <div className="flex -space-x-2">
            {['bg-teal-500','bg-blue-500','bg-purple-500','bg-pink-500'].map((c,i) => (
              <div key={i} className={`w-7 h-7 rounded-full ${c} border-2 border-[#060b10] flex items-center justify-center text-white text-[10px] font-bold`}>
                {String.fromCharCode(65+i)}
              </div>
            ))}
          </div>
          <p className="text-sm text-white/45">
            <span className="text-white/70 font-semibold">500+ PMs</span> making faster decisions
          </p>
        </div>

        {/* Floating product cards */}
        <div className="relative w-full max-w-5xl mt-20">
          {/* Center card */}
          <div className="relative mx-auto max-w-2xl z-10 rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/60">
            {/* Fake browser chrome */}
            <div className="bg-[#161b22] px-4 py-3 flex items-center gap-2 border-b border-white/8">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <div className="flex-1 mx-4 bg-white/5 rounded-md px-3 py-1 text-[11px] text-white/30 font-mono">
                pulse.ai/what-next
              </div>
            </div>
            <div className="bg-[#0d1117] p-6">
              {/* Mock What's Next output */}
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-white font-semibold text-sm">Prioritized Features</h3>
                <div className="flex gap-1.5">
                  <span className="text-[10px] bg-teal-500/15 text-teal-400 border border-teal-500/25 px-2 py-0.5 rounded-full">6 features ranked</span>
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  {rank:1,name:'Team workload visibility',priority:'Critical',stars:5,impact:'High',effort:'Med'},
                  {rank:2,name:'Calendar sprint view',priority:'High',stars:4,impact:'High',effort:'Low'},
                  {rank:3,name:'Figma integration',priority:'High',stars:4,impact:'Med',effort:'Med'},
                  {rank:4,name:'Automated reporting',priority:'Medium',stars:3,impact:'Med',effort:'High'},
                ].map(f => (
                  <div key={f.rank} className="bg-white/4 border border-white/8 rounded-xl p-3.5 flex items-center gap-3 hover:bg-white/6 transition-colors cursor-pointer">
                    <span className="text-white/20 font-bold text-xl w-7 text-center font-mono">#{f.rank}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white/85 font-medium text-sm truncate">{f.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {[1,2,3,4,5].map(s => <span key={s} className={`text-[11px] ${s<=f.stars?'text-amber-400':'text-white/15'}`}>★</span>)}
                        <span className="text-white/30 text-[10px]">Impact: {f.impact}</span>
                      </div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                      f.priority==='Critical'?'bg-red-500/15 text-red-300 border-red-500/25':
                      'bg-orange-500/15 text-orange-300 border-orange-500/25'}`}>{f.priority}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Left floating card */}
          <div className="hidden lg:block absolute -left-8 top-8 w-60 bg-[#161b22] border border-white/10 rounded-xl p-4 shadow-2xl rotate-[-3deg] z-20">
            <p className="text-[10px] text-white/40 uppercase tracking-widest mb-2 font-semibold">PMF Score</p>
            <p className="text-4xl font-bold text-teal-400">73</p>
            <p className="text-xs text-white/40 mt-1">Approaching PMF</p>
            <div className="mt-3 space-y-1.5">
              {[{l:'Social Proof',v:82},{l:'Problem Fit',v:75}].map(d => (
                <div key={d.l}>
                  <div className="w-full bg-white/10 rounded-full h-1">
                    <div className="h-1 rounded-full bg-teal-400" style={{width:`${d.v}%`}} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right floating card */}
          <div className="hidden lg:block absolute -right-8 top-12 w-56 bg-[#161b22] border border-white/10 rounded-xl p-4 shadow-2xl rotate-[2.5deg] z-20">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 rounded-full bg-teal-500/20 flex items-center justify-center">
                <Sparkles className="w-2.5 h-2.5 text-teal-400" />
              </div>
              <p className="text-[11px] text-white/60 font-medium">Pulse AI</p>
            </div>
            <p className="text-[11px] text-white/70 leading-relaxed">
              "Top priority: <span className="text-teal-400 font-medium">Team workload view</span>. 85% of interviews mentioned this. Estimated 3-week sprint."
            </p>
          </div>
        </div>
      </section>

      {/* ── Marquee ───────────────────────────────────────────────────── */}
      <div className="border-y border-white/8 bg-white/3 py-1">
        <p className="text-center text-[10px] text-white/25 uppercase tracking-[0.2em] font-semibold mb-3 mt-3">Trusted by product teams at</p>
        <Marquee />
        <div className="mb-2" />
      </div>

      {/* ── Stats row ─────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/8 rounded-2xl overflow-hidden">
          {[
            { value: '< 10 min', label: 'Feedback to feature spec' },
            { value: '5', label: 'AI-powered modules' },
            { value: '4-tab', label: 'Interview workflow' },
            { value: '0–100', label: 'PMF score range' },
          ].map((s, i) => (
            <div key={i} className="bg-[#0c1117] px-8 py-10 flex flex-col items-center text-center">
              <p className="text-3xl md:text-4xl font-bold text-white mb-2">{s.value}</p>
              <p className="text-sm text-white/40">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Feature tabs ──────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pb-24" id="features">
        <div className="text-center mb-14">
          <p className="text-xs text-teal-400 uppercase tracking-[0.2em] font-semibold mb-3">The full PM research stack</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
            Every tool a PM needs,<br className="hidden md:block" /> in one place
          </h2>
        </div>

        {/* Tab pills */}
        <div className="flex flex-wrap gap-2 justify-center mb-12">
          {FEATURE_TABS.map((tab, i) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(i)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === i
                  ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/25'
                  : 'bg-white/6 border border-white/10 text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h3 className="text-3xl font-bold text-white mb-4 leading-snug">{currentTab.headline}</h3>
            <p className="text-white/55 text-base leading-relaxed mb-8">{currentTab.description}</p>
            <ul className="space-y-3 mb-8">
              {currentTab.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-teal-500/20 border border-teal-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="h-3 w-3 text-teal-400" />
                  </div>
                  <span className="text-white/70 text-sm">{b}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => navigate('/auth')}
              className="group flex items-center gap-2 text-teal-400 hover:text-teal-300 font-medium text-sm transition-colors"
            >
              Try {currentTab.label} free
              <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
          <div className="lg:pl-4">
            {currentTab.preview}
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────── */}
      <section className="bg-[#0c1117] border-y border-white/8 py-24 px-6" id="how-it-works">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs text-teal-400 uppercase tracking-[0.2em] font-semibold mb-3">Get started in minutes</p>
            <h2 className="text-4xl md:text-5xl font-bold text-white">How Pulse works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Feed in your data',
                desc: 'Paste app store reviews, interview notes, usage insights, or just describe your product. Pulse accepts any format.',
                icon: BarChart3,
              },
              {
                step: '02',
                title: 'AI analyses in seconds',
                desc: 'Claude AI reads every signal, clusters themes, scores features, and generates structured outputs — no templates needed.',
                icon: Sparkles,
              },
              {
                step: '03',
                title: 'Ship with confidence',
                desc: 'Get ranked features with PRD snippets, dev tasks, and PMF scores. Share one-click reports with your team.',
                icon: Rocket,
              },
            ].map((s, i) => (
              <div key={i} className="relative">
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 right-0 w-1/2 h-px bg-gradient-to-r from-white/20 to-transparent translate-x-full" />
                )}
                <div className="bg-white/4 border border-white/8 rounded-2xl p-7 hover:border-teal-500/30 hover:bg-white/6 transition-all duration-300">
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center">
                      <s.icon className="w-5 h-5 text-teal-400" />
                    </div>
                    <span className="text-5xl font-bold text-white/6 font-mono">{s.step}</span>
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">{s.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonial ───────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="flex justify-center gap-1 mb-6">
          {[1,2,3,4,5].map(s => <Star key={s} className="h-5 w-5 text-amber-400 fill-amber-400" />)}
        </div>
        <blockquote className="text-2xl md:text-3xl font-medium text-white/80 leading-relaxed mb-8">
          "Pulse cut our research synthesis time from two days to under an hour.
          The feature prioritization output goes straight into our sprint planning."
        </blockquote>
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full bg-teal-500 flex items-center justify-center font-bold text-white">S</div>
          <div className="text-left">
            <p className="text-sm font-semibold text-white">Sarah K.</p>
            <p className="text-xs text-white/40">Senior PM at a Series B startup</p>
          </div>
        </div>
      </section>

      {/* ── Capabilities grid ─────────────────────────────────────────── */}
      <section className="bg-[#0c1117] border-y border-white/8 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs text-teal-400 uppercase tracking-[0.2em] font-semibold mb-3">Everything included</p>
            <h2 className="text-4xl md:text-5xl font-bold text-white">Built for the full research loop</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {icon: MessageSquare, title:'Interview Copilot', desc:'4-tab workflow from cohort to synthesis'},
              {icon: Search, title:'Review Analysis', desc:'Sentiment themes + trend charts from raw text'},
              {icon: Globe, title:'Competitive Research', desc:'SWOT, feature matrix, sentiment vs. competitors'},
              {icon: Lightbulb, title:"What's Next", desc:'AI-ranked features with PRD snippets + dev tasks'},
              {icon: Rocket, title:'PMF Audit', desc:'0–100 score across 5 product-market fit dimensions'},
              {icon: Sparkles, title:'Chat with Context', desc:'Ask follow-up questions with full session context'},
            ].map((cap, i) => (
              <div key={i} className="group bg-white/4 border border-white/8 rounded-2xl p-6 hover:border-teal-500/30 hover:bg-teal-500/5 transition-all duration-300 cursor-pointer" onClick={() => navigate('/auth')}>
                <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/20 flex items-center justify-center mb-4 group-hover:bg-teal-500/25 transition-colors">
                  <cap.icon className="w-5 h-5 text-teal-400" />
                </div>
                <h3 className="text-white font-semibold text-sm mb-1.5">{cap.title}</h3>
                <p className="text-white/45 text-xs leading-relaxed">{cap.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Voice OS Section ──────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="relative bg-gradient-to-br from-teal-950/60 via-[#0c1117] to-[#0c1117] rounded-3xl border border-teal-500/20 overflow-hidden p-8 md:p-12">
          {/* Background glow */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-teal-500/10 blur-[80px] rounded-full pointer-events-none" />

          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            {/* Left: copy */}
            <div>
              <div className="inline-flex items-center gap-2 bg-teal-500/15 border border-teal-500/25 text-teal-400 text-xs font-semibold px-3 py-1.5 rounded-full mb-5">
                <Phone className="h-3.5 w-3.5" /> New: Voice OS
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white leading-snug mb-4">
                Aria AI calls your leads.<br />
                <span className="text-teal-400">You get the insights.</span>
              </h2>
              <p className="text-white/55 text-base leading-relaxed mb-6">
                Upload a contact list, set your campaign, and Aria — our outbound voice AI — 
                calls each person, qualifies their interest, and logs every response. 
                No sales team required.
              </p>
              <ul className="space-y-2.5 mb-8">
                {[
                  'Upload CSV or enter contacts manually',
                  'Aria introduces herself, asks one qualifying question',
                  'Classifies each call: Interested · Not Interested · Unclear',
                  'Full call analytics with recordings & transcripts',
                ].map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-white/70">
                    <div className="w-4 h-4 rounded-full bg-teal-500/25 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="h-2.5 w-2.5 text-teal-400" />
                    </div>
                    {b}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => navigate('/auth')}
                className="group flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/25 text-sm"
              >
                <Phone className="h-4 w-4" />
                Launch a Voice Campaign
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Right: mini UI preview */}
            <div className="bg-[#0d1117] rounded-2xl border border-white/10 p-5 shadow-2xl">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                <span className="ml-2 text-white/30 text-[10px] font-mono">Voice Campaign — Call Analytics</span>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[{v:'24', l:'Called', c:'text-white'},{v:'14', l:'Interested', c:'text-teal-400'},{v:'58%', l:'Connect Rate', c:'text-teal-400'}].map(s => (
                  <div key={s.l} className="bg-white/5 rounded-lg p-2.5 text-center">
                    <p className={`text-xl font-bold ${s.c}`}>{s.v}</p>
                    <p className="text-[10px] text-white/40 mt-0.5">{s.l}</p>
                  </div>
                ))}
              </div>

              {/* Call rows */}
              <div className="space-y-2">
                {[
                  {name:'Sarah M.', phone:'+1 555 0142', intent:'interested', dur:'52s'},
                  {name:'James R.', phone:'+1 555 0198', intent:'not_interested', dur:'28s'},
                  {name:'Priya K.', phone:'+1 555 0221', intent:'interested', dur:'67s'},
                  {name:'Tom B.', phone:'+1 555 0309', intent:'unclear', dur:'41s'},
                ].map((row, i) => (
                  <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                    <div>
                      <p className="text-[11px] font-medium text-white/80">{row.name}</p>
                      <p className="text-[10px] text-white/35 font-mono">{row.phone}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-white/30">{row.dur}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                        row.intent === 'interested' ? 'bg-teal-500/20 text-teal-400' :
                        row.intent === 'not_interested' ? 'bg-red-500/20 text-red-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {row.intent === 'interested' ? '✓ Interested' : row.intent === 'not_interested' ? '✗ Not Interested' : '? Unclear'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-32 px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-teal-950/20 to-transparent pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-teal-500/8 blur-[100px] rounded-full pointer-events-none" />
        <div className="relative max-w-3xl mx-auto text-center">
          <p className="text-xs text-teal-400 uppercase tracking-[0.2em] font-semibold mb-4">Ready to move faster?</p>
          <h2 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
            Shape your product<br />
            <span className="text-teal-400">with clarity.</span>
          </h2>
          <p className="text-white/50 text-lg mb-10">No credit card. No setup. Start turning feedback into decisions in minutes.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/auth')}
              className="group flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-400 text-white font-semibold text-base px-8 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/30 hover:shadow-teal-400/40 hover:scale-[1.02]"
            >
              Get started free
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="flex items-center justify-center gap-2 bg-white/8 hover:bg-white/12 border border-white/15 text-white/80 hover:text-white font-medium text-base px-8 py-4 rounded-xl transition-all duration-200"
            >
              Try as guest
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/8 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <PulseLogo size="xs" />
            <span className="text-sm font-semibold text-white">Pulse</span>
            <span className="text-white/30 text-xs ml-2">© 2025</span>
          </div>
          <div className="flex items-center gap-6">
            {['Features', 'Privacy', 'Terms'].map(l => (
              <button key={l} className="text-xs text-white/35 hover:text-white/70 transition-colors">{l}</button>
            ))}
          </div>
          <p className="text-xs text-white/30">AI co-pilot for product managers</p>
        </div>
      </footer>
    </div>
  );
}
