import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Phone, TrendingUp, Users, CheckCircle2, XCircle, HelpCircle,
  RefreshCw, Play, Clock, PhoneOff, ChevronDown, ChevronUp,
  Filter, Download, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const INTENT_STYLES = {
  interested: { label: 'Interested', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-500/10 border-green-500/20', icon: CheckCircle2 },
  not_interested: { label: 'Not Interested', color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20', icon: XCircle },
  unclear: { label: 'Unclear', color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', icon: HelpCircle },
};

const STATUS_STYLES = {
  completed: { label: 'Completed', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
  failed: { label: 'Failed', color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20' },
  no_answer: { label: 'No Answer', color: 'text-muted-foreground', bg: 'bg-muted border-border' },
  in_progress: { label: 'In Progress', color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20' },
  pending: { label: 'Pending', color: 'text-muted-foreground', bg: 'bg-muted border-border' },
  busy: { label: 'Busy', color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20' },
};

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground mb-1">{label}</p>
            <p className={`text-3xl font-bold ${color || 'text-foreground'}`}>{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CallRow({ call, campaignName }) {
  const [expanded, setExpanded] = useState(false);
  const intent = INTENT_STYLES[call.intent] || INTENT_STYLES.unclear;
  const statusStyle = STATUS_STYLES[call.status] || STATUS_STYLES.pending;

  const formatDuration = (secs) => {
    if (!secs) return '0s';
    if (secs < 60) return `${secs}s`;
    return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div
        className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Phone className="h-3.5 w-3.5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{call.phone || 'Unknown'}</p>
          <p className="text-xs text-muted-foreground">{call.call_id}</p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusStyle.bg} ${statusStyle.color}`}>
            {statusStyle.label}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${intent.bg} ${intent.color}`}>
            {intent.label}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          {formatDuration(call.duration)}
        </div>
        {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
      </div>

      {expanded && (
        <div className="border-t border-border p-4 bg-muted/20 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div><p className="text-muted-foreground mb-0.5">Campaign</p><p className="font-medium">{campaignName || '—'}</p></div>
            <div><p className="text-muted-foreground mb-0.5">Duration</p><p className="font-medium">{formatDuration(call.duration)}</p></div>
            <div><p className="text-muted-foreground mb-0.5">Disconnect</p><p className="font-medium capitalize">{call.disconnect_reason?.replace('_', ' ') || '—'}</p></div>
            <div><p className="text-muted-foreground mb-0.5">Retries</p><p className="font-medium">{call.retry_count || 0}</p></div>
          </div>

          {call.disposition_metrics && Object.keys(call.disposition_metrics).length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">AI Disposition Metrics</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(call.disposition_metrics).map(([k, v]) => (
                  <span key={k} className="text-xs bg-card border border-border px-2.5 py-1 rounded-full">
                    <span className="text-muted-foreground">{k}: </span>
                    <span className="font-medium">{String(v)}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {call.recording_url && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">Recording</p>
              <audio controls className="w-full h-8" src={call.recording_url}>
                Your browser does not support audio.
              </audio>
            </div>
          )}

          {call.created_at && (
            <p className="text-xs text-muted-foreground">
              Called at: {new Date(call.created_at).toLocaleString()}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function CallAnalytics() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState('all');
  const [intentFilter, setIntentFilter] = useState('all');

  const fetchAnalytics = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const params = {};
      if (selectedCampaign !== 'all') params.campaign_id = selectedCampaign;
      const res = await axios.get(`${API}/voice/analytics`, { params });
      setData(res.data);
    } catch (e) {
      toast({ title: 'Failed to load analytics', variant: 'destructive' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, [selectedCampaign]);

  const campaigns = data?.campaigns || [];
  const allCalls = data?.calls || [];
  const summary = data?.summary || {};

  const filteredCalls = intentFilter === 'all'
    ? allCalls
    : allCalls.filter(c => c.intent === intentFilter);

  const pieData = [
    { name: 'Interested', value: summary.interested || 0, color: '#22c55e' },
    { name: 'Not Interested', value: summary.not_interested || 0, color: '#ef4444' },
    { name: 'Unclear', value: summary.unclear || 0, color: '#eab308' },
  ].filter(d => d.value > 0);

  const getCampaignName = (call) => {
    // Try to match call to a campaign via smallest_campaign_id - approximate
    return campaigns[0]?.campaign_name || 'Campaign';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Loading analytics...</span>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-3">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Phone className="h-5 w-5 text-primary" /> Call Analytics
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">Live data from Aria\'s outbound campaigns</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => fetchAnalytics(true)} disabled={refreshing} className="gap-1.5 text-xs">
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={() => window.location.href = '/voice-campaigns'} className="gap-1.5 text-xs">
            <Phone className="h-3.5 w-3.5" /> New Campaign
          </Button>
        </div>
      </div>

      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <Phone className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <h3 className="font-semibold">No campaigns yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Launch a voice campaign to see call analytics here.</p>
          <Button onClick={() => window.location.href = '/voice-campaigns'}>Create Campaign</Button>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
              <SelectTrigger className="w-52 h-8 text-xs">
                <SelectValue placeholder="All campaigns" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Campaigns</SelectItem>
                {campaigns.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.campaign_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={intentFilter} onValueChange={setIntentFilter}>
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue placeholder="All intent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Intent</SelectItem>
                <SelectItem value="interested">Interested</SelectItem>
                <SelectItem value="not_interested">Not Interested</SelectItem>
                <SelectItem value="unclear">Unclear</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <StatCard icon={Users} label="Total Calls" value={summary.total || 0} />
            <StatCard icon={CheckCircle2} label="Connected" value={summary.completed || 0} sub={`${summary.connect_rate || 0}% connect rate`} color="text-green-600 dark:text-green-400" />
            <StatCard icon={TrendingUp} label="Interested" value={summary.interested || 0} sub={`${summary.interested_pct || 0}% of connected`} color="text-primary" />
            <StatCard icon={Clock} label="Avg Duration" value={`${summary.avg_duration || 0}s`} />
          </div>

          {/* Charts row */}
          {pieData.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Intent Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Campaigns Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 pt-2">
                    {campaigns.map(c => (
                      <div key={c.id} className="flex items-center justify-between">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{c.campaign_name}</p>
                          <p className="text-xs text-muted-foreground">{c.company_name} &bull; {c.contacts_count} contacts</p>
                        </div>
                        <Badge variant="outline" className={`text-xs flex-shrink-0 ${
                          c.status === 'running' ? 'border-green-500/30 text-green-600 dark:text-green-400' : 'border-border text-muted-foreground'
                        }`}>{c.status}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Calls table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Call Logs ({filteredCalls.length})</h3>
            </div>

            {filteredCalls.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm">
                {allCalls.length === 0 ? 'No calls yet. Aria is queued and will start calling soon.' : 'No calls match this filter.'}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredCalls.map((call, i) => (
                  <CallRow key={call.call_id || i} call={call} campaignName={getCampaignName(call)} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
