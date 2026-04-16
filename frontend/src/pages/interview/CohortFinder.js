import React, { useState } from 'react';
import axios from 'axios';
import { Users, CheckCircle, XCircle, ChevronRight } from 'lucide-react';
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

export default function CohortFinder() {
  const { state, updateInputs, setOutputs, setActiveTab } = useInterviewCopilot();
  const [loading, setLoading] = useState(false);
  const { saveSession } = useSessionSaver();
  const { toast } = useToast();

  const inputs = state.cohortInputs;
  const outputs = state.cohortOutputs;
  const hasRequiredInput = inputs.productDescription.trim().length > 10;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/generate`, {
        type: 'cohort',
        input: inputs,
      });
      setOutputs('cohort', res.data);
      // Auto-save session
      await saveSession('cohort', inputs, res.data);
      toast({ title: 'Cohorts identified!', description: `Found ${res.data.cohorts?.length || 0} cohorts.` });
    } catch (e) {
      toast({ title: 'Error', description: e.response?.data?.detail || 'Failed to generate cohorts.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCohort = (cohort) => {
    updateInputs('plan', {
      cohortName: cohort.name,
      researchGoals: inputs.researchGoals,
      productDescription: inputs.productDescription,
    });
    updateInputs('simulate', {
      cohortName: cohort.name,
      productDescription: inputs.productDescription,
    });
    setActiveTab('plan');
    toast({ title: 'Cohort selected', description: `"${cohort.name}" ready for planning.` });
  };

  const getSlackContent = () => {
    if (!outputs?.cohorts) return '';
    return `*Pulse — Interview Cohorts for ${inputs.productDescription?.slice(0, 40)}...*\n\n${outputs.cohorts.map((c, i) => `${i + 1}. *${c.name}*\n${c.description}\n_Recruit via: ${c.recruitmentSignals?.join(', ')}_`).join('\n\n')}`;
  };

  return (
    <div className="space-y-5">
      <div className="section-output">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" /> Define Your Research
        </h3>
        <div className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Product Description *</Label>
            <Textarea
              placeholder="Describe your product: what it does, who uses it, what stage it's at..."
              value={inputs.productDescription}
              onChange={e => updateInputs('cohort', { productDescription: e.target.value })}
              className="min-h-[80px] text-sm resize-none"
              data-testid="cohort-product-desc"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Research Goals</Label>
            <Textarea
              placeholder="What do you need to learn? What decisions will this research inform?"
              value={inputs.researchGoals}
              onChange={e => updateInputs('cohort', { researchGoals: e.target.value })}
              className="min-h-[60px] text-sm resize-none"
              data-testid="cohort-goals"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Target Users (optional)</Label>
            <Textarea
              placeholder="Any known user segments, demographics, or behaviors..."
              value={inputs.targetUsers}
              onChange={e => updateInputs('cohort', { targetUsers: e.target.value })}
              className="min-h-[50px] text-sm resize-none"
              data-testid="cohort-target-users"
            />
          </div>
          <Button
            onClick={handleGenerate}
            disabled={loading || !hasRequiredInput}
            className="w-full"
            data-testid="cohort-generate-btn"
          >
            {loading ? 'Identifying cohorts...' : 'Identify Interview Cohorts'}
          </Button>
        </div>
      </div>

      {loading && (
        <AnalysisProgressBar
          messages={['Analyzing product context...', 'Identifying user segments...', 'Building cohort profiles...', 'Defining exclusion criteria...']}
        />
      )}

      {outputs && !loading && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Identified Cohorts</h3>
            <div className="flex items-center gap-2">
              <SendToSlack getContent={getSlackContent} />
              <CopyButton text={JSON.stringify(outputs.cohorts, null, 2)} />
            </div>
          </div>
          {outputs.cohorts?.map((cohort, i) => (
            <Card key={i} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="font-semibold text-sm text-foreground">{cohort.name}</h4>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSelectCohort(cohort)}
                    className="text-xs h-7 flex-shrink-0"
                    data-testid={`select-cohort-${i}`}
                  >
                    Use this cohort <ChevronRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{cohort.description}</p>
                
                {cohort.recruitmentSignals?.length > 0 && (
                  <div className="mb-2">
                    <p className="text-xs font-medium text-foreground mb-1.5 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3 text-green-500" /> Recruitment Signals
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cohort.recruitmentSignals.map((s, si) => (
                        <span key={si} className="text-xs bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {cohort.exclusionCriteria?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-foreground mb-1.5 flex items-center gap-1">
                      <XCircle className="h-3 w-3 text-red-500" /> Exclude If
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cohort.exclusionCriteria.map((c, ci) => (
                        <span key={ci} className="text-xs bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full">{c}</span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
