import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, Layout, Database, CheckSquare, Clock, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CopyButton } from './CopyButton';

function Section({ icon: Icon, title, content, mono }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-3.5 text-left hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">{title}</span>
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>
      {open && (
        <div className="p-4 border-t border-border bg-muted/20">
          <div className="flex justify-end mb-2">
            <CopyButton text={content} />
          </div>
          <pre className={`text-sm whitespace-pre-wrap leading-relaxed ${mono ? 'font-mono text-xs' : ''}`}>{content}</pre>
        </div>
      )}
    </div>
  );
}

export default function ImplementationPlan({ plan, loading }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">Generating implementation plan...</span>
      </div>
    );
  }

  if (!plan) return null;

  const totalHours = plan.devTasks?.reduce((sum, t) => sum + (t.hours || 0), 0) || 0;

  return (
    <div className="space-y-3">
      <Section icon={FileText} title="Product Requirements Document" content={plan.prd} mono={false} />
      <Section icon={Layout} title="UI Mockup / Flow" content={plan.uiMock} mono={false} />
      <Section icon={Database} title="Data Model" content={plan.dataModel} mono={true} />
      
      {plan.devTasks && plan.devTasks.length > 0 && (
        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Dev Tasks</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              ~{totalHours}h total
            </div>
          </div>
          <div className="space-y-2">
            {plan.devTasks.map((task, i) => (
              <div key={i} className="flex items-start justify-between gap-3 text-sm p-2.5 rounded-md bg-muted/30">
                <span className="text-foreground flex-1">{task.task}</span>
                <Badge variant="outline" className="text-xs flex-shrink-0">{task.hours}h</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
