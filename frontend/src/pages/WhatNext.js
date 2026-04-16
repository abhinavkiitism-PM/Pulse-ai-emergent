import React, { useState } from 'react';
import axios from 'axios';
import { Lightbulb, Star, ChevronDown, ChevronUp, Download, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AnalysisProgressBar from '@/components/AnalysisProgressBar';
import { CopyButton } from '@/components/CopyButton';
import ImplementationPlan from '@/components/ImplementationPlan';
import SendToSlack from '@/components/SendToSlack';
import { useSessionSaver } from '@/hooks/useSessionSaver';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DEMO_DATA = {
  productDescription: 'Linear - a project management tool for software teams. Currently at Series B with 15k active teams.',
  interviewInsights: 'Users want better sprint planning. Engineers love the speed. PMs want more reporting. Common frustration: can\'t see team workload. Teams want Figma integration.',
  reviews: '5★: Best PM tool ever. Fast and clean. ★★★★: Love it but wish there was a calendar view. ★★★: Missing integrations with Confluence. ★★★★★: Keyboard shortcuts are amazing.',
  usageData: 'Sprint view: 85% usage. Roadmap: 40% usage. Reports: 20% usage. Top drop-off: in report creation flow.',
};

const PRIORITY_STYLES = {
  critical: 'pulse-badge-critical',
  high: 'pulse-badge-high',
  medium: 'pulse-badge-medium',
  low: 'pulse-badge-low',
};

function StarRating({ stars }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`h-3.5 w-3.5 ${s <= stars ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'}`} />
      ))}
    </div>
  );
}

function FeatureCard({ feature, index }) {
  const [showPlan, setShowPlan] = useState(false);
  const [plan, setPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const { toast } = useToast();

  const handleGetPlan = async () => {
    if (plan) { setShowPlan(!showPlan); return; }
    setShowPlan(true);
    setLoadingPlan(true);
    try {
      const res = await axios.post(`${API}/generate`, {
        type: 'implementation',
        input: { featureName: feature.name, prdSnippet: feature.prdSnippet },
      });
      setPlan(res.data);
    } catch (e) {
      toast({ title: 'Error generating plan', variant: 'destructive' });
    } finally { setLoadingPlan(false); }
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="p-4">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-muted-foreground/40 tabular-nums w-8">#{feature.rank}</span>
              <div>
                <p className="font-semibold text-sm text-foreground">{feature.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <StarRating stars={feature.stars} />
                  <span className={PRIORITY_STYLES[feature.priority] || PRIORITY_STYLES.medium}>{feature.priority}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                feature.impact === 'high' ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20' : 
                feature.impact === 'medium' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20' : 
                'bg-muted text-muted-foreground border-border'
              }`}>Impact: {feature.impact}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                feature.effort === 'low' ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20' : 
                feature.effort === 'medium' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20' : 
                'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
              }`}>Effort: {feature.effort}</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{feature.evidence}</p>
          {feature.prdSnippet && (
            <p className="text-xs text-foreground/70 bg-muted/40 rounded p-2.5 font-mono leading-relaxed">{feature.prdSnippet}</p>
          )}
        </div>
        <div className="border-t border-border px-4 py-2.5 flex items-center justify-between bg-muted/20">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleGetPlan}
            className="text-xs h-7 text-primary"
            data-testid={`impl-plan-btn-${index}`}
          >
            <Zap className="h-3.5 w-3.5 mr-1" />
            {showPlan ? 'Hide' : 'Get'} Implementation Plan
            {showPlan ? <ChevronUp className="h-3.5 w-3.5 ml-1" /> : <ChevronDown className="h-3.5 w-3.5 ml-1" />}
          </Button>
        </div>
        {showPlan && (
          <div className="p-4 border-t border-border">
            <ImplementationPlan plan={plan} loading={loadingPlan} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function WhatNext() {
  const [inputs, setInputs] = useState({ productDescription: '', interviewInsights: '', reviews: '', usageData: '' });
  const [outputs, setOutputs] = useState(null);
  const [loading, setLoading] = useState(false);
  const { saveSession } = useSessionSaver();
  const { toast } = useToast();

  const hasInput = Object.values(inputs).some(v => v.trim().length > 10);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/generate`, { type: 'what-next', input: inputs });
      setOutputs(res.data);
      await saveSession('what-next', inputs, res.data);
      toast({ title: "Prioritization ready!", description: `${res.data.features?.length || 0} features ranked.` });
    } catch (e) {
      toast({ title: 'Error', description: 'Prioritization failed.', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  const handleExport = (format) => {
    if (!outputs) return;
    const content = format === 'json'
      ? JSON.stringify(outputs, null, 2)
      : outputs.features?.map(f =>
          `# ${f.rank}. ${f.name}\n**Priority:** ${f.priority} | **Stars:** ${f.stars}/5\n**Evidence:** ${f.evidence}\n\n`
        ).join('') || '';
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `whats-next.${format}`;
    a.click(); URL.revokeObjectURL(url);
  };

  const getSlackContent = () => {
    if (!outputs?.features) return '';
    const featureList = outputs.features.slice(0, 5).map(f =>
      `${f.rank}. *${f.name}* (${f.priority}) — Impact: ${f.impact}, Effort: ${f.effort}`
    ).join('\n');
    return `*Pulse — What's Next: Feature Prioritization*\n\n${outputs.summary || ''}\n\n*Top Features:*\n${featureList}`;
  };

  return (
    <div className="min-h-full bg-background">
      {/* Page header */}
      <div className="border-b border-border bg-card px-6 py-5">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2.5 mb-0.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Lightbulb className="h-4 w-4 text-amber-500" />
            </div>
            <h2 className="text-base font-bold text-foreground">What's Next</h2>
          </div>
          <p className="text-sm text-muted-foreground ml-[36px]">AI-ranked feature prioritization with implementation plans.</p>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
      <div className="section-output space-y-4 mb-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Input Data</h3>
          <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => setInputs(DEMO_DATA)} data-testid="demo-data-btn">
            Load Demo
          </Button>
        </div>
        {[
          { key: 'productDescription', label: 'Product Description *', placeholder: 'Describe your product, stage, key users...' },
          { key: 'interviewInsights', label: 'Interview Insights', placeholder: 'Key themes from user interviews...' },
          { key: 'reviews', label: 'App Store Reviews', placeholder: 'Sample reviews or review themes...' },
          { key: 'usageData', label: 'Usage Data Insights', placeholder: 'Feature adoption, drop-off points, engagement...' },
        ].map(f => (
          <div key={f.key}>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{f.label}</Label>
            <Textarea
              placeholder={f.placeholder}
              value={inputs[f.key]}
              onChange={e => setInputs({ ...inputs, [f.key]: e.target.value })}
              className="min-h-[70px] text-sm resize-none"
              data-testid={`whatnext-${f.key}`}
            />
          </div>
        ))}
        <Button onClick={handleGenerate} disabled={loading || !hasInput} className="w-full" data-testid="whatnext-generate-btn">
          {loading ? 'Prioritizing...' : 'Prioritize Features'}
        </Button>
      </div>

      {loading && (
        <AnalysisProgressBar messages={['Reading all inputs...', 'Weighing impact vs effort...', 'Ranking by priority...', 'Generating PRD snippets...', 'Finalizing roadmap...']} />
      )}

      {outputs && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Prioritized Features</h3>
            <div className="flex items-center gap-2">
              <SendToSlack getContent={getSlackContent} />
              <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => handleExport('md')}>
                <Download className="h-3 w-3 mr-1" /> MD
              </Button>
              <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => handleExport('json')}>
                <Download className="h-3 w-3 mr-1" /> JSON
              </Button>
              <CopyButton text={JSON.stringify(outputs, null, 2)} />
            </div>
          </div>

          {outputs.summary && (
            <div className="p-4 bg-muted/40 rounded-lg">
              <p className="text-sm text-foreground leading-relaxed">{outputs.summary}</p>
            </div>
          )}

          <div className="space-y-3">
            {outputs.features?.map((f, i) => (
              <FeatureCard key={i} feature={f} index={i} />
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
