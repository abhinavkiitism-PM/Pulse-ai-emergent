import React, { useState } from 'react';
import axios from 'axios';
import { Rocket, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import AnalysisProgressBar from '@/components/AnalysisProgressBar';
import { CopyButton } from '@/components/CopyButton';
import SendToSlack from '@/components/SendToSlack';
import { useSessionSaver } from '@/hooks/useSessionSaver';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function ScoreGauge({ score }) {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444';
  const label = score >= 80 ? 'Strong PMF' : score >= 60 ? 'Approaching PMF' : 'Early Stage';
  
  return (
    <div className="flex flex-col items-center py-6">
      <div className="relative">
        <svg width="180" height="100" viewBox="0 0 180 100">
          <path
            d="M 10 90 A 80 80 0 0 1 170 90"
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 10 90 A 80 80 0 0 1 170 90"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 251.3} 251.3`}
            style={{ transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <span className="text-4xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>
      <p className="mt-2 text-sm font-semibold" style={{ color }}>{label}</p>
    </div>
  );
}

function DimensionBar({ dimension, data }) {
  const score = data.score;
  const colorClass = score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-400' : 'bg-red-500';
  const textColor = score >= 80 ? 'text-green-600 dark:text-green-400' : score >= 60 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-500 dark:text-red-400';
  
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium text-foreground">{data.label}</span>
        <span className={`text-sm font-bold ${textColor}`}>{score}</span>
      </div>
      <div className="w-full bg-muted rounded-full h-2.5 mb-1">
        <div className={`h-2.5 rounded-full ${colorClass} transition-all duration-1000`} style={{ width: `${score}%` }} />
      </div>
      <p className="text-xs text-muted-foreground">{data.insight}</p>
    </div>
  );
}

export default function PmfAudit() {
  const [inputs, setInputs] = useState({
    productName: '',
    productDescription: '',
    targetMarket: '',
    userFeedback: '',
    retentionData: '',
    competition: '',
    growthSignals: '',
  });
  const [outputs, setOutputs] = useState(null);
  const [loading, setLoading] = useState(false);
  const { saveSession } = useSessionSaver();
  const { toast } = useToast();

  const hasInput = inputs.productName.trim().length > 2 && inputs.productDescription.trim().length > 10;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/generate`, { type: 'pmf-audit', input: inputs });
      setOutputs(res.data);
      await saveSession('pmf-audit', inputs, res.data);
      toast({ title: 'PMF Audit complete!', description: `Score: ${res.data.score}/100` });
    } catch (e) {
      toast({ title: 'Error', description: 'PMF audit failed.', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  const getSlackContent = () => {
    if (!outputs) return '';
    const dims = outputs.dimensions ? Object.entries(outputs.dimensions).map(([, d]) => `• ${d.label}: ${d.score}/100`).join('\n') : '';
    return `*Pulse — PMF Audit: ${inputs.productName}*\n\n*Overall Score: ${outputs.score}/100 — ${outputs.status}*\n\n${outputs.verdict}\n\n*Dimensions:*\n${dims}\n\n*Top Recommendation:* ${outputs.recommendations?.[0] || ''}`;
  };

  const FIELDS = [
    { key: 'productName', label: 'Product Name *', type: 'input', placeholder: 'e.g., Notion, Linear, Figma' },
    { key: 'productDescription', label: 'Product Description *', placeholder: 'What it does, who uses it, core value prop...' },
    { key: 'targetMarket', label: 'Target Market', placeholder: 'Market size, segment, typical customer...' },
    { key: 'userFeedback', label: 'User Feedback Summary', placeholder: 'NPS scores, survey results, qualitative feedback...' },
    { key: 'retentionData', label: 'Retention / Growth Data', placeholder: 'DAU/MAU ratio, churn rate, MoM growth...' },
    { key: 'competition', label: 'Competitive Landscape', placeholder: 'Who are your competitors? How do you differ?' },
    { key: 'growthSignals', label: 'Growth Signals', placeholder: 'Referrals, organic growth, press mentions...' },
  ];

  return (
    <div className="min-h-full bg-background">
      {/* Page header */}
      <div className="border-b border-border bg-card px-6 py-5">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2.5 mb-0.5">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <Rocket className="h-4 w-4 text-primary" />
            </div>
            <h2 className="text-base font-bold text-foreground">PMF Audit</h2>
          </div>
          <p className="text-sm text-muted-foreground ml-[36px]">Quantify your product-market fit across 5 key dimensions.</p>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
      <div className="section-output space-y-4 mb-5">
        <h3 className="text-sm font-semibold">Product Information</h3>
        {FIELDS.map(f => (
          <div key={f.key}>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{f.label}</Label>
            {f.type === 'input' ? (
              <Input value={inputs[f.key]} onChange={e => setInputs({ ...inputs, [f.key]: e.target.value })}
                placeholder={f.placeholder} className="text-sm" data-testid={`pmf-${f.key}`} />
            ) : (
              <Textarea value={inputs[f.key]} onChange={e => setInputs({ ...inputs, [f.key]: e.target.value })}
                placeholder={f.placeholder} className="min-h-[60px] text-sm resize-none" data-testid={`pmf-${f.key}`} />
            )}
          </div>
        ))}
        <Button onClick={handleGenerate} disabled={loading || !hasInput} className="w-full" data-testid="pmf-generate-btn">
          {loading ? 'Auditing...' : 'Run PMF Audit'}
        </Button>
      </div>

      {loading && (
        <AnalysisProgressBar messages={['Analyzing product context...', 'Evaluating market signals...', 'Scoring dimensions...', 'Calculating PMF score...', 'Writing verdict...']} />
      )}

      {outputs && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">PMF Audit Results</h3>
            <div className="flex items-center gap-2">
              <SendToSlack getContent={getSlackContent} />
              <CopyButton text={JSON.stringify(outputs, null, 2)} />
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              <ScoreGauge score={outputs.score} />
            </CardContent>
          </Card>

          {outputs.verdict && (
            <div className="p-4 bg-muted/40 rounded-lg">
              <p className="text-sm text-foreground leading-relaxed">{outputs.verdict}</p>
            </div>
          )}

          {outputs.dimensions && (
            <Card>
              <CardContent className="p-5">
                <h4 className="text-sm font-semibold mb-4">Dimension Breakdown</h4>
                {Object.entries(outputs.dimensions).map(([key, data]) => (
                  <DimensionBar key={key} dimension={key} data={data} />
                ))}
              </CardContent>
            </Card>
          )}

          {outputs.trendSignals && (
            <div className="section-output">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5" /> Trend Signals
              </p>
              <p className="text-sm text-foreground">{outputs.trendSignals}</p>
            </div>
          )}

          {outputs.recommendations?.length > 0 && (
            <div className="section-output">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Recommendations</p>
              <ul className="space-y-2">
                {outputs.recommendations.map((r, i) => (
                  <li key={i} className="text-sm flex items-start gap-2">
                    <span className="text-primary font-bold mt-0.5">{i + 1}.</span> {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
