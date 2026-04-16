import React, { useState } from 'react';
import axios from 'axios';
import { Play, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AnalysisProgressBar from '@/components/AnalysisProgressBar';
import { CopyButton } from '@/components/CopyButton';
import { useInterviewCopilot } from '@/contexts/InterviewCopilotContext';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Simulate() {
  const { state, updateInputs, setOutputs, setActiveTab } = useInterviewCopilot();
  const [loading, setLoading] = useState(false);
  const [expandedPersona, setExpandedPersona] = useState(0);
  const { toast } = useToast();

  const inputs = state.simulateInputs;
  const outputs = state.simulateOutputs;
  const hasRequiredInput = inputs.cohortName?.trim().length > 2 && inputs.questions?.length > 0;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/generate`, {
        type: 'simulate',
        input: inputs,
      });
      setOutputs('simulate', res.data);
      // Send to wrapup
      updateInputs('wrapup', {
        simulatedResponses: res.data.personas || [],
        productDescription: inputs.productDescription,
      });
      toast({ title: 'Simulation complete!', description: `${res.data.personas?.length || 0} personas simulated.` });
    } catch (e) {
      toast({ title: 'Error', description: e.response?.data?.detail || 'Simulation failed.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="section-output">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Play className="h-4 w-4 text-primary" /> Simulation Setup
        </h3>
        <div className="space-y-4">
          <div className="p-3 bg-muted/40 rounded-lg">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Cohort:</span> {inputs.cohortName || 'Not set — go back to Plan Interview'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="font-medium text-foreground">Questions:</span> {inputs.questions?.length || 0} loaded
            </p>
          </div>
          {inputs.questions?.length === 0 && (
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Interview Questions (one per line)</Label>
              <Textarea
                placeholder="Paste your questions here, one per line..."
                className="min-h-[100px] text-sm resize-none"
                onChange={e => {
                  const qs = e.target.value.split('\n').filter(q => q.trim());
                  updateInputs('simulate', { questions: qs });
                }}
                data-testid="simulate-questions"
              />
            </div>
          )}
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Additional context</Label>
            <Textarea
              placeholder="Any additional context about the product or users..."
              value={inputs.productDescription || ''}
              onChange={e => updateInputs('simulate', { productDescription: e.target.value })}
              className="min-h-[60px] text-sm resize-none"
              data-testid="simulate-context"
            />
          </div>
          <Button
            onClick={handleGenerate}
            disabled={loading || !hasRequiredInput}
            className="w-full"
            data-testid="simulate-generate-btn"
          >
            {loading ? 'Running simulation...' : 'Simulate Interviews'}
          </Button>
        </div>
      </div>

      {loading && (
        <AnalysisProgressBar
          messages={['Creating personas...', 'Simulating responses...', 'Adding nuance and variability...', 'Extracting key insights...']}
        />
      )}

      {outputs && !loading && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Simulated Responses</h3>
            <div className="flex items-center gap-2">
              <CopyButton text={JSON.stringify(outputs.personas, null, 2)} />
              <Button
                size="sm"
                variant="outline"
                onClick={() => setActiveTab('wrapup')}
                className="text-xs h-7"
              >
                Wrap Up <ChevronRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          </div>

          {/* Persona tabs */}
          <div className="flex gap-2 flex-wrap">
            {outputs.personas?.map((p, i) => (
              <button
                key={i}
                onClick={() => setExpandedPersona(i)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  expandedPersona === i
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted text-muted-foreground border-border hover:border-primary/50'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          {outputs.personas?.[expandedPersona] && (
            <Card>
              <CardContent className="p-4">
                <div className="mb-3">
                  <p className="font-semibold text-sm">{outputs.personas[expandedPersona].name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{outputs.personas[expandedPersona].background}</p>
                </div>
                <div className="space-y-3">
                  {outputs.personas[expandedPersona].responses?.map((r, ri) => (
                    <div key={ri} className="border border-border rounded-lg p-3">
                      <p className="text-xs font-medium text-muted-foreground mb-1.5">Q: {r.question}</p>
                      <p className="text-sm text-foreground mb-2 leading-relaxed">\u201c{r.answer}\u201d</p>
                      <p className="text-xs bg-primary/5 text-primary border border-primary/15 rounded px-2.5 py-1.5">
                        💡 Insight: {r.insight}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
