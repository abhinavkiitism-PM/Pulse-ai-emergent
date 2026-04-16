import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useInterviewCopilot } from '@/contexts/InterviewCopilotContext';
import CohortFinder from './interview/CohortFinder';
import PlanInterview from './interview/PlanInterview';
import Simulate from './interview/Simulate';
import WrapUp from './interview/WrapUp';

const TABS = [
  { id: 'cohort', label: 'Cohort Finder' },
  { id: 'plan', label: 'Plan Interview' },
  { id: 'simulate', label: 'Simulate' },
  { id: 'wrapup', label: 'Wrap-Up' },
];

export default function InterviewCopilot() {
  const { state, setActiveTab } = useInterviewCopilot();

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-foreground">Interview Copilot</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Plan, simulate, and synthesize user interviews end-to-end.</p>
      </div>

      <Tabs value={state.activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 mb-5">
          {TABS.map(tab => (
            <TabsTrigger key={tab.id} value={tab.id} className="text-xs sm:text-sm" data-testid={`tab-${tab.id}`}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="cohort">
          <CohortFinder />
        </TabsContent>
        <TabsContent value="plan">
          <PlanInterview />
        </TabsContent>
        <TabsContent value="simulate">
          <Simulate />
        </TabsContent>
        <TabsContent value="wrapup">
          <WrapUp />
        </TabsContent>
      </Tabs>
    </div>
  );
}
