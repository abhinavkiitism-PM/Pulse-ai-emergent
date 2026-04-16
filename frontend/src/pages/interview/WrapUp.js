import React, { useState } from 'react';
import axios from 'axios';
import { Layers, CheckSquare, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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

export default function WrapUp() {
  const { state, updateInputs, setOutputs } = useInterviewCopilot();
  const [loading, setLoading] = useState(false);
  const { saveSession } = useSessionSaver();
  const { toast } = useToast();

  const inputs = state.wrapupInputs;
  const outputs = state.wrapupOutputs;
  const hasRequiredInput = inputs.productDescription?.trim().length > 5 || inputs.notes?.trim().length > 20 || inputs.simulatedResponses?.length > 0;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/generate`, {
        type: 'wrapup',
        input: inputs,
      });
      setOutputs('wrapup', res.data);
      await saveSession('wrapup', inputs, res.data);
      toast({ title: 'Synthesis complete!', description: `${res.data.themes?.length || 0} themes identified.` });
    } catch (e) {
      toast({ title: 'Error', description: e.response?.data?.detail || 'Synthesis failed.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const getSlackContent = () => {
    if (!outputs) return '';
    const themes = outputs.themes?.map((t, i) => `${i + 1}. *${t.theme}*: ${t.evidence}`).join('\n') || '';
    const actions = outputs.actionItems?.map(a => `• ${a}`).join('\n') || '';
    return `*Pulse — Research Synthesis*\n\n*Key Themes:*\n${themes}\n\n*Action Items:*\n${actions}\n\n*Recommendation:* ${outputs.recommendations || ''}`;
  };

  return (
    <div className="space-y-5">
      <div className="section-output">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Layers className="h-4 w-4 text-primary" /> Interview Notes
        </h3>
        <div className="space-y-4">
          {inputs.simulatedResponses?.length > 0 && (
            <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <p className="text-xs text-green-700 dark:text-green-400">
                ✅ {inputs.simulatedResponses.length} simulated persona(s) loaded
              </p>
            </div>
          )}
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Product / Context</Label>
            <Textarea
              placeholder="Brief product description for context..."
              value={inputs.productDescription || ''}
              onChange={e => updateInputs('wrapup', { productDescription: e.target.value })}
              className="min-h-[60px] text-sm resize-none"
              data-testid="wrapup-product-desc"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Raw Notes (optional)</Label>
            <Textarea
              placeholder="Paste any raw interview notes, quotes, or observations..."
              value={inputs.notes || ''}
              onChange={e => updateInputs('wrapup', { notes: e.target.value })}
              className="min-h-[100px] text-sm resize-none"
              data-testid="wrapup-notes"
            />
          </div>
          <Button
            onClick={handleGenerate}
            disabled={loading || !hasRequiredInput}
            className="w-full"
            data-testid="wrapup-generate-btn"
          >
            {loading ? 'Synthesizing...' : 'Synthesize Findings'}
          </Button>
        </div>
      </div>

      {loading && (
        <AnalysisProgressBar
          messages={['Reading through responses...', 'Identifying patterns...', 'Grouping into themes...', 'Writing action items...', 'Finalizing recommendations...']}
        />
      )}

      {outputs && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Research Synthesis</h3>
            <div className="flex items-center gap-2">
              <SendToSlack getContent={getSlackContent} />
              <CopyButton text={JSON.stringify(outputs, null, 2)} />
            </div>
          </div>

          {outputs.themes?.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Themes</p>
              <div className="space-y-3">
                {outputs.themes.map((t, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <p className="font-semibold text-sm mb-2">{t.theme}</p>
                      <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{t.evidence}</p>
                      {t.quotes?.length > 0 && (
                        <div className="space-y-2">
                          {t.quotes.map((q, qi) => (
                            <p key={qi} className="text-xs italic border-l-2 border-primary pl-3 text-muted-foreground">
                              \u201c{q}\u201d
                            </p>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {outputs.actionItems?.length > 0 && (
            <div className="section-output">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <CheckSquare className="h-3.5 w-3.5" /> Action Items
              </p>
              <ul className="space-y-1.5">
                {outputs.actionItems.map((item, i) => (
                  <li key={i} className="text-sm flex items-start gap-2">
                    <span className="text-primary font-bold mt-0.5">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {outputs.recommendations && (
            <div className="section-output">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <Lightbulb className="h-3.5 w-3.5" /> Recommendations
              </p>
              <p className="text-sm text-foreground leading-relaxed">{outputs.recommendations}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
