import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useInterviewCopilot } from '@/contexts/InterviewCopilotContext';
import { MessageSquare, Users, ClipboardList, Play, Layers } from 'lucide-react';
import CohortFinder from './interview/CohortFinder';
import PlanInterview from './interview/PlanInterview';
import Simulate from './interview/Simulate';
import WrapUp from './interview/WrapUp';

const TABS = [
  { id: 'cohort', label: 'Cohort Finder', icon: Users, step: '01' },
  { id: 'plan', label: 'Plan Interview', icon: ClipboardList, step: '02' },
  { id: 'simulate', label: 'Simulate', icon: Play, step: '03' },
  { id: 'wrapup', label: 'Wrap-Up', icon: Layers, step: '04' },
];

export default function InterviewCopilot() {
  const { state, setActiveTab } = useInterviewCopilot();

  return (
    <div className="min-h-full bg-background">
      {/* Page header */}
      <div className="border-b border-border bg-card px-6 py-5">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2.5 mb-0.5">
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <MessageSquare className="h-4 w-4 text-blue-500" />
            </div>
            <h2 className="text-base font-bold text-foreground">Interview Copilot</h2>
          </div>
          <p className="text-sm text-muted-foreground ml-[36px]">Plan, simulate, and synthesize user interviews end-to-end.</p>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
        <Tabs value={state.activeTab} onValueChange={setActiveTab}>
          {/* Step tabs */}
          <TabsList className="w-full h-auto grid grid-cols-4 gap-1 p-1 bg-muted/50 rounded-xl mb-6">
            {TABS.map((tab, i) => {
              const isActive = state.activeTab === tab.id;
              const isPast = TABS.findIndex(t => t.id === state.activeTab) > i;
              return (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="group relative flex flex-col items-center gap-0.5 py-2.5 px-1 rounded-lg text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary data-[state=inactive]:text-muted-foreground transition-all duration-200"
                  data-testid={`tab-${tab.id}`}
                >
                  <tab.icon className={`h-3.5 w-3.5 mb-0.5 transition-transform duration-200 ${isActive ? 'text-primary scale-110' : ''}`} />
                  <span className="hidden sm:block leading-none">{tab.label}</span>
                  <span className="sm:hidden leading-none">{tab.step}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent value="cohort" className="animate-fade-up">
            <CohortFinder />
          </TabsContent>
          <TabsContent value="plan" className="animate-fade-up">
            <PlanInterview />
          </TabsContent>
          <TabsContent value="simulate" className="animate-fade-up">
            <Simulate />
          </TabsContent>
          <TabsContent value="wrapup" className="animate-fade-up">
            <WrapUp />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
