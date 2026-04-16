import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Trash2, Share2, ExternalLink, Search, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TYPE_LABELS = {
  interview: { label: 'Interview', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  explore: { label: 'Review Analysis', color: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
  competitive: { label: 'Competitive', color: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20' },
  'what-next': { label: "What's Next", color: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  'pmf-audit': { label: 'PMF Audit', color: 'bg-primary/10 text-primary border-primary/20' },
};

function SessionCard({ session, onDelete, onShare, onClick }) {
  const typeInfo = TYPE_LABELS[session.type] || { label: session.type, color: 'bg-muted text-muted-foreground border-border' };
  const date = new Date(session.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <Card className="cursor-pointer hover:border-primary/30 transition-colors" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${typeInfo.color}`}>{typeInfo.label}</span>
              <span className="text-xs text-muted-foreground">{date}</span>
            </div>
            <p className="text-sm font-medium text-foreground truncate">{session.title}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
            <Button variant="ghost" size="icon" onClick={() => onShare(session)} className="h-7 w-7" title="Share">
              <Share2 className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(session.id)} className="h-7 w-7 text-destructive hover:text-destructive" title="Delete">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function History() {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isGuest || !user) { setLoading(false); return; }
    fetchSessions();
  }, [user]);

  const fetchSessions = async () => {
    try {
      const res = await axios.get(`${API}/sessions?user_id=${user.id}`);
      setSessions(res.data);
    } catch (e) {
      toast({ title: 'Failed to load sessions', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/sessions/${id}`);
      setSessions(s => s.filter(x => x.id !== id));
      toast({ title: 'Session deleted' });
    } catch (e) {
      toast({ title: 'Delete failed', variant: 'destructive' });
    }
  };

  const handleShare = async (session) => {
    try {
      const res = await axios.post(`${API}/sessions/${session.id}/share`);
      const url = `${window.location.origin}/shared/${res.data.shareId}`;
      await navigator.clipboard.writeText(url);
      toast({ title: 'Share link copied!', description: url });
    } catch (e) {
      toast({ title: 'Share failed', variant: 'destructive' });
    }
  };

  const filtered = sessions.filter(s =>
    s.title?.toLowerCase().includes(search.toLowerCase()) ||
    s.type?.toLowerCase().includes(search.toLowerCase())
  );

  if (isGuest) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Clock className="h-12 w-12 text-muted-foreground/40" />
        <h3 className="text-base font-semibold">Sign in to save sessions</h3>
        <p className="text-sm text-muted-foreground text-center max-w-sm">Guest sessions are not persisted. Create an account to save your analyses and access them later.</p>
        <Button onClick={() => navigate('/auth')} data-testid="signin-prompt-btn">Sign In</Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">History</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{sessions.length} saved sessions</p>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs w-48"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground text-sm">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
          <Clock className="h-10 w-10 text-muted-foreground/30" />
          <p className="text-sm font-medium">{search ? 'No sessions match your search' : 'No sessions yet'}</p>
          <p className="text-xs text-muted-foreground">Run an analysis to see your history here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(s => (
            <SessionCard key={s.id} session={s} onDelete={handleDelete} onShare={handleShare} onClick={() => setSelected(s)} />
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">{selected?.title}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${TYPE_LABELS[selected.type]?.color || 'bg-muted'}`}>
                  {TYPE_LABELS[selected.type]?.label || selected.type}
                </span>
                <span className="text-xs text-muted-foreground">{new Date(selected.created_at).toLocaleString()}</span>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Inputs</p>
                <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto whitespace-pre-wrap">
                  {JSON.stringify(selected.inputs, null, 2)}
                </pre>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Outputs</p>
                <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto whitespace-pre-wrap max-h-64">
                  {JSON.stringify(selected.outputs, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
