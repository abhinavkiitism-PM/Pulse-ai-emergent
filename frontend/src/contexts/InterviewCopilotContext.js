import React, { createContext, useContext, useState } from 'react';

const InterviewCopilotContext = createContext(null);

const initialState = {
  // Tab 1 - Cohort Finder
  cohortInputs: {
    productDescription: '',
    researchGoals: '',
    targetUsers: '',
  },
  cohortOutputs: null,
  selectedCohort: null,

  // Tab 2 - Plan Interview
  planInputs: {
    cohortName: '',
    researchGoals: '',
    productDescription: '',
    format: '45-minute semi-structured',
  },
  planOutputs: null,

  // Tab 3 - Simulate
  simulateInputs: {
    cohortName: '',
    productDescription: '',
    questions: [],
  },
  simulateOutputs: null,

  // Tab 4 - Wrap-Up
  wrapupInputs: {
    productDescription: '',
    notes: '',
    simulatedResponses: [],
  },
  wrapupOutputs: null,

  // Active tab
  activeTab: 'cohort',
};

export function InterviewCopilotProvider({ children }) {
  const [state, setState] = useState(initialState);

  const update = (key, value) => {
    setState(prev => ({ ...prev, [key]: value }));
  };

  const updateInputs = (tabKey, inputs) => {
    setState(prev => ({ ...prev, [`${tabKey}Inputs`]: { ...prev[`${tabKey}Inputs`], ...inputs } }));
  };

  const setOutputs = (tabKey, outputs) => {
    setState(prev => ({ ...prev, [`${tabKey}Outputs`]: outputs }));
  };

  const setActiveTab = (tab) => {
    setState(prev => ({ ...prev, activeTab: tab }));
  };

  const reset = () => setState(initialState);

  return (
    <InterviewCopilotContext.Provider value={{ state, update, updateInputs, setOutputs, setActiveTab, reset }}>
      {children}
    </InterviewCopilotContext.Provider>
  );
}

export function useInterviewCopilot() {
  const context = useContext(InterviewCopilotContext);
  if (!context) throw new Error('useInterviewCopilot must be used within InterviewCopilotProvider');
  return context;
}

export default InterviewCopilotContext;
