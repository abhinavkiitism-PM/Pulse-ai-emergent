import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plug, Slack, Zap, CheckCircle, XCircle, Trash2, TestTube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SERVICES = [
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send AI analysis summaries directly to Slack channels.',
    icon: '\ud83d\udcac',
    placeholder: 'https://hooks.slack.com/services/...',
  },
  {
    id: 'jira',
    name: 'Jira',
    description: 'Push feature tickets and PRDs to Jira projects.',
    icon: '\ud83d\udce6',
    placeholder: 'https://your-domain.atlassian.net/rest/api/...',
  },
];

function ConnectionCard({ service, connection, onSave, onDelete, onTest }) {
  const [url, setUrl] = useState(connection?.webhook_url || '');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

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

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">{service.icon}</span>
            <span>{service.name}</span>
          </div>
          {connection?.is_active ? (
            <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">Connected</Badge>
          ) : (
            <Badge variant="outline" className="text-xs">Not connected</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">{service.description}</p>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Webhook URL</Label>
          <div className="flex gap-2">
            <Input
              placeholder={service.placeholder}
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="text-xs flex-1"
              type="url"
              data-testid={`${service.id}-webhook-input`}
            />
            <Button size="sm" onClick={handleSave} disabled={saving || !url.trim()} className="text-xs flex-shrink-0" data-testid={`${service.id}-save-btn`}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
        {connection && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleTest} disabled={testing} className="text-xs" data-testid={`${service.id}-test-btn`}>
              <TestTube className="h-3.5 w-3.5 mr-1" />
              {testing ? 'Testing...' : 'Test'}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onDelete(connection.id)} className="text-xs text-destructive hover:text-destructive">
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
      toast({ title: `${service} connected!` });
    } catch (e) {
      toast({ title: 'Save failed', variant: 'destructive' });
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
        toast({ title: 'Test successful!', description: res.data.message });
      } else {
        toast({ title: 'Test failed', description: res.data.message, variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Test failed', variant: 'destructive' });
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="mb-5">
        <h2 className="text-lg font-bold">Connections</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Connect Pulse to your team's tools.</p>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground py-8 text-center">Loading...</div>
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
    </div>
  );
}
