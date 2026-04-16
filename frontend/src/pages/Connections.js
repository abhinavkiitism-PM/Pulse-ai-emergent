import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, TestTube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Official Slack SVG logo
const SlackLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.7 32.2c0 2.8-2.3 5.1-5.1 5.1-2.8 0-5.1-2.3-5.1-5.1 0-2.8 2.3-5.1 5.1-5.1H19.7v5.1z" fill="#E01E5A"/>
    <path d="M22.3 32.2c0-2.8 2.3-5.1 5.1-5.1 2.8 0 5.1 2.3 5.1 5.1v12.7c0 2.8-2.3 5.1-5.1 5.1-2.8 0-5.1-2.3-5.1-5.1V32.2z" fill="#E01E5A"/>
    <path d="M27.4 19.7c-2.8 0-5.1-2.3-5.1-5.1 0-2.8 2.3-5.1 5.1-5.1 2.8 0 5.1 2.3 5.1 5.1V19.7h-5.1z" fill="#36C5F0"/>
    <path d="M27.4 22.3c2.8 0 5.1 2.3 5.1 5.1 0 2.8-2.3 5.1-5.1 5.1H14.7c-2.8 0-5.1-2.3-5.1-5.1 0-2.8 2.3-5.1 5.1-5.1H27.4z" fill="#36C5F0"/>
    <path d="M39.9 27.4c0-2.8 2.3-5.1 5.1-5.1 2.8 0 5.1 2.3 5.1 5.1 0 2.8-2.3 5.1-5.1 5.1H39.9v-5.1z" fill="#2EB67D"/>
    <path d="M37.3 27.4c0 2.8-2.3 5.1-5.1 5.1-2.8 0-5.1-2.3-5.1-5.1V14.7c0-2.8 2.3-5.1 5.1-5.1 2.8 0 5.1 2.3 5.1 5.1V27.4z" fill="#2EB67D"/>
    <path d="M32.2 39.9c2.8 0 5.1 2.3 5.1 5.1 0 2.8-2.3 5.1-5.1 5.1-2.8 0-5.1-2.3-5.1-5.1V39.9h5.1z" fill="#ECB22E"/>
    <path d="M32.2 37.3c-2.8 0-5.1-2.3-5.1-5.1 0-2.8 2.3-5.1 5.1-5.1H44.9c2.8 0 5.1 2.3 5.1 5.1 0 2.8-2.3 5.1-5.1 5.1H32.2z" fill="#ECB22E"/>
  </svg>
);

// Official Jira SVG logo
const JiraLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="jira-gradient-a" x1="15.988" y1="18.996" x2="8.336" y2="11.344" gradientUnits="userSpaceOnUse">
        <stop offset=".18" stopColor="#0052cc"/>
        <stop offset="1" stopColor="#2684ff"/>
      </linearGradient>
      <linearGradient id="jira-gradient-b" x1="16.014" y1="13.013" x2="23.717" y2="20.716" gradientUnits="userSpaceOnUse">
        <stop offset=".18" stopColor="#0052cc"/>
        <stop offset="1" stopColor="#2684ff"/>
      </linearGradient>
    </defs>
    <path d="M15.973 1.193L8.336 8.83l4.655 4.655 3.007-3.007 7.647 7.647 4.668-4.668L15.973 1.193z" fill="#2684ff"/>
    <path d="M15.973 11.336l-7.637 7.637 4.643 4.643 2.994-2.994 7.636 7.636 4.657-4.657-12.293-12.265z" fill="url(#jira-gradient-a)"/>
    <path d="M15.987 11.35L8.35 18.987l-7.637-7.637 7.637-7.637 7.637 7.637z" fill="url(#jira-gradient-b)" transform="translate(0 .015)"/>
  </svg>
);

const SERVICES = [
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send AI analysis summaries directly to any Slack channel via incoming webhooks.',
    Logo: SlackLogo,
    placeholder: 'https://hooks.slack.com/services/T.../B.../...',
    helpUrl: 'https://api.slack.com/messaging/webhooks',
    helpText: 'Create a Slack app → Incoming Webhooks → Add to workspace',
    accentColor: 'border-[#E01E5A]/20 bg-[#E01E5A]/5',
    badgeColor: 'bg-[#E01E5A]/10 text-[#E01E5A] border-[#E01E5A]/20',
  },
  {
    id: 'jira',
    name: 'Jira',
    description: 'Push feature tickets and implementation PRDs to your Jira project board.',
    Logo: JiraLogo,
    placeholder: 'https://your-domain.atlassian.net/rest/api/2/issue',
    helpUrl: 'https://developer.atlassian.com/cloud/jira/platform/rest/v2/',
    helpText: 'Use Jira REST API → create issue endpoint with Basic Auth',
    accentColor: 'border-[#0052CC]/20 bg-[#0052CC]/5',
    badgeColor: 'bg-[#0052CC]/10 text-[#0052CC] border-[#0052CC]/20',
  },
];

function ConnectionCard({ service, connection, onSave, onDelete, onTest }) {
  const [url, setUrl] = useState(connection?.webhook_url || '');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  // Update local state when connection changes
  useEffect(() => {
    setUrl(connection?.webhook_url || '');
  }, [connection]);

  const handleSave = async () => {
    if (!url.trim()) return;
    setSaving(true);
    await onSave(service.id, url);
    setSaving(false);
  };

  const handleTest = async () => {
    if (!connection) return;
    setTesting(true);
    await onTest(connection.id);
    setTesting(false);
  };

  const isConnected = !!connection?.is_active;

  return (
    <Card className={`overflow-hidden transition-colors ${isConnected ? service.accentColor : ''}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center shadow-sm">
              <service.Logo size={22} />
            </div>
            <div>
              <p className="font-semibold text-foreground">{service.name}</p>
              {isConnected && (
                <p className="text-xs text-muted-foreground font-normal">{connection.webhook_url.slice(0, 45)}...</p>
              )}
            </div>
          </div>
          {isConnected ? (
            <Badge className={`text-xs border ${service.badgeColor}`}>Connected</Badge>
          ) : (
            <Badge variant="outline" className="text-xs">Not connected</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">{service.description}</p>
        
        <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-2.5 flex items-start gap-2">
          <span className="text-primary mt-0.5">ℹ</span>
          <span>{service.helpText}. <a href={service.helpUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Docs →</a></span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Webhook URL</Label>
          <div className="flex gap-2">
            <Input
              placeholder={service.placeholder}
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="text-xs flex-1 font-mono"
              type="url"
              data-testid={`${service.id}-webhook-input`}
            />
            <Button 
              size="sm" 
              onClick={handleSave} 
              disabled={saving || !url.trim()} 
              className="text-xs flex-shrink-0" 
              data-testid={`${service.id}-save-btn`}
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>

        {connection && (
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleTest} 
              disabled={testing} 
              className="text-xs"
              data-testid={`${service.id}-test-btn`}
            >
              <TestTube className="h-3.5 w-3.5 mr-1" />
              {testing ? 'Testing...' : 'Test Connection'}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onDelete(connection.id)} 
              className="text-xs text-destructive hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Connections() {
  const { user } = useAuth();
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (user && !user.isGuest) fetchConnections();
    else setLoading(false);
  }, [user]);

  const fetchConnections = async () => {
    try {
      const res = await axios.get(`${API}/connections?user_id=${user.id}`);
      setConnections(res.data);
    } catch (e) {} finally { setLoading(false); }
  };

  const handleSave = async (service, url) => {
    try {
      const res = await axios.post(`${API}/connections`, {
        user_id: user.id,
        service,
        webhook_url: url,
        is_active: true,
      });
      setConnections(prev => {
        const filtered = prev.filter(c => c.service !== service);
        return [...filtered, res.data];
      });
      toast({ title: `${service.charAt(0).toUpperCase() + service.slice(1)} connected!`, description: 'Webhook saved successfully.' });
    } catch (e) {
      toast({ title: 'Save failed', description: 'Could not save webhook URL.', variant: 'destructive' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/connections/${id}`);
      setConnections(prev => prev.filter(c => c.id !== id));
      toast({ title: 'Connection removed' });
    } catch (e) {
      toast({ title: 'Delete failed', variant: 'destructive' });
    }
  };

  const handleTest = async (id) => {
    try {
      const res = await axios.post(`${API}/connections/${id}/test`);
      if (res.data.success) {
        toast({ title: '✅ Test successful!', description: res.data.message });
      } else {
        toast({ title: 'Test failed', description: res.data.message, variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Test failed', variant: 'destructive' });
    }
  };

  if (user?.isGuest) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
          <SlackLogo size={28} />
        </div>
        <h3 className="text-base font-semibold">Sign in to manage connections</h3>
        <p className="text-sm text-muted-foreground text-center max-w-sm">Connect Pulse to Slack and Jira to share analyses with your team. Requires an account.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="mb-5">
        <h2 className="text-lg font-bold">Connections</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Connect Pulse to your team's tools for seamless sharing.</p>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground py-8 text-center">Loading connections...</div>
      ) : (
        <div className="space-y-4">
          {SERVICES.map(service => (
            <ConnectionCard
              key={service.id}
              service={service}
              connection={connections.find(c => c.service === service.id)}
              onSave={handleSave}
              onDelete={handleDelete}
              onTest={handleTest}
            />
          ))}
        </div>
      )}

      <div className="mt-6 p-4 bg-muted/40 rounded-lg border border-border">
        <p className="text-xs font-medium text-foreground mb-1">💡 How it works</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Once connected, a "Send to Slack" button appears on all analysis output pages. 
          Your team gets a formatted summary of insights directly in your channel.
        </p>
      </div>
    </div>
  );
}
