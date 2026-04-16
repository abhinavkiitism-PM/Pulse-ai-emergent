import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Zap } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TYPE_LABELS = {
  interview: 'Interview Copilot',
  explore: 'Review Analysis',
  competitive: 'Competitive Research',
  'what-next': "What's Next",
  'pmf-audit': 'PMF Audit',
};

export default function SharedSession() {
  const { shareId } = useParams();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await axios.get(`${API}/shared/${shareId}`);
        setSession(res.data);
      } catch (e) {
        setError('Session not found or link has expired.');
      } finally { setLoading(false); }
    };
    fetchSession();
  }, [shareId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Loading shared session...</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <Zap className="h-10 w-10 text-muted-foreground/30" />
        <p className="text-base font-medium">{error || 'Session not found'}</p>
        <a href="/" className="text-sm text-primary hover:underline">Go to Pulse</a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card px-6 py-3 flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
          <Zap className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="text-sm font-bold">Pulse</span>
        <span className="text-sm text-muted-foreground mx-2">/</span>
        <span className="text-sm text-muted-foreground">Shared Session</span>
      </header>
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-xl font-bold mb-1">{session.title}</h1>
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full">
            {TYPE_LABELS[session.type] || session.type}
          </span>
          <span className="text-xs text-muted-foreground">
            {new Date(session.created_at).toLocaleDateString()}
          </span>
        </div>
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Input</p>
            <pre className="text-xs bg-card border border-border p-4 rounded-lg overflow-auto whitespace-pre-wrap">
              {JSON.stringify(session.inputs, null, 2)}
            </pre>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Output</p>
            <pre className="text-xs bg-card border border-border p-4 rounded-lg overflow-auto whitespace-pre-wrap">
              {JSON.stringify(session.outputs, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
