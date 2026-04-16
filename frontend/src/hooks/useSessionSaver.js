import { useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TYPE_TITLES = {
  cohort: (inputs) => `Cohort Research: ${inputs.productDescription?.slice(0, 40) || 'Untitled'}`,
  plan: (inputs) => `Interview Plan: ${inputs.cohortName || 'Untitled'}`,
  simulate: (inputs) => `Simulation: ${inputs.cohortName || 'Untitled'}`,
  wrapup: (inputs) => `Synthesis: ${inputs.productDescription?.slice(0, 40) || 'Untitled'}`,
  explore: (inputs) => `Review Analysis: ${inputs.productName || 'Untitled'}`,
  competitive: (inputs) => `Competitive Research: ${inputs.yourProduct || 'Untitled'}`,
  'what-next': (inputs) => `What's Next: ${inputs.productDescription?.slice(0, 40) || 'Untitled'}`,
  implementation: (inputs) => `Implementation: ${inputs.featureName || 'Untitled'}`,
  'pmf-audit': (inputs) => `PMF Audit: ${inputs.productName || 'Untitled'}`,
};

export function useSessionSaver() {
  const { user, isGuest } = useAuth();

  const saveSession = useCallback(async (type, inputs, outputs) => {
    // Don't save for guests
    if (!user || isGuest) return null;

    try {
      const titleFn = TYPE_TITLES[type] || (() => `${type} analysis`);
      const title = titleFn(inputs);

      const res = await axios.post(`${API}/sessions`, {
        user_id: user.id,
        type,
        title,
        inputs,
        outputs,
      });

      return res.data;
    } catch (e) {
      console.error('Failed to save session:', e);
      return null;
    }
  }, [user, isGuest]);

  return { saveSession };
}
