import React, { useState, useRef } from 'react';
import axios from 'axios';
import {
  Phone, Upload, Plus, Trash2, Play, Users,
  Building2, FileText, ChevronRight, Loader2, CheckCircle2, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  // Find header
  const header = lines[0].toLowerCase();
  const nameIdx = header.split(',').findIndex(h => h.includes('name'));
  const phoneIdx = header.split(',').findIndex(h => h.includes('phone') || h.includes('number'));
  if (nameIdx === -1 || phoneIdx === -1) return [];
  return lines.slice(1)
    .map(line => {
      const cols = line.split(',').map(c => c.replace(/"/g, '').trim());
      return { name: cols[nameIdx] || '', phone: cols[phoneIdx] || '' };
    })
    .filter(r => r.name && r.phone);
}

export default function VoiceCampaigns() {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileRef = useRef(null);

  const [campaignName, setCampaignName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contacts, setContacts] = useState([{ name: '', phone: '' }]);
  const [inputMode, setInputMode] = useState('table'); // 'table' | 'csv'
  const [loading, setLoading] = useState(false);
  const [launched, setLaunched] = useState(null);

  const addRow = () => setContacts([...contacts, { name: '', phone: '' }]);
  const removeRow = (i) => setContacts(contacts.filter((_, idx) => idx !== i));
  const updateRow = (i, field, val) => {
    const updated = [...contacts];
    updated[i] = { ...updated[i], [field]: val };
    setContacts(updated);
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseCSV(ev.target.result);
      if (parsed.length === 0) {
        toast({ title: 'CSV parse error', description: 'Make sure your CSV has Name and Phone columns.', variant: 'destructive' });
        return;
      }
      setContacts(parsed);
      setInputMode('table');
      toast({ title: `${parsed.length} contacts loaded from CSV` });
    };
    reader.readAsText(file);
  };

  const validContacts = contacts.filter(c => c.name.trim() && c.phone.trim());
  const canLaunch = campaignName.trim() && companyName.trim() && validContacts.length > 0;

  const handleLaunch = async () => {
    if (!canLaunch) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/voice/campaigns`, {
        user_id: user?.id,
        campaign_name: campaignName,
        company_name: companyName,
        contacts: validContacts,
      });
      setLaunched(res.data);
      toast({ title: '✅ Campaign launched!', description: `${res.data.contacts_count} contacts queued for calling.` });
    } catch (e) {
      toast({
        title: 'Launch failed',
        description: e.response?.data?.detail || 'Could not start campaign.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setLaunched(null);
    setCampaignName('');
    setCompanyName('');
    setContacts([{ name: '', phone: '' }]);
  };

  if (launched) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="flex flex-col items-center text-center py-12 gap-4">
          <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center">
            <CheckCircle2 className="h-8 w-8 text-green-500" />
          </div>
          <h2 className="text-xl font-bold">Campaign Launched!</h2>
          <p className="text-muted-foreground text-sm max-w-sm">
            <span className="font-semibold text-foreground">{launched.contacts_count}</span> contacts have been queued.
            Aria will begin calling them shortly.
          </p>
          <div className="flex gap-3 mt-2">
            <Button onClick={() => window.location.href = '/call-analytics'} className="gap-2">
              <Phone className="h-4 w-4" /> View Analytics
            </Button>
            <Button variant="outline" onClick={handleReset}>New Campaign</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
            <Phone className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-lg font-bold">Voice Campaign</h2>
        </div>
        <p className="text-sm text-muted-foreground">Aria AI will call your contacts, qualify their interest, and log the results.</p>
      </div>

      {/* Campaign details */}
      <Card className="mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" /> Campaign Setup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Campaign Name *</Label>
              <Input
                placeholder="e.g., Q3 Outreach"
                value={campaignName}
                onChange={e => setCampaignName(e.target.value)}
                className="text-sm"
                data-testid="campaign-name"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Company Name *</Label>
              <Input
                placeholder="e.g., Acme Corp"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                className="text-sm"
                data-testid="company-name"
              />
            </div>
          </div>
          <div className="p-3 bg-muted/40 rounded-lg">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Aria\'s intro:</span>{' '}
              "Hi [Name], this is Aria calling from <span className="text-primary font-medium">{companyName || '[Company Name]'}</span>.
              I hope I\'m not catching you at a bad time — I\'ll keep this really quick..."
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Contacts */}
      <Card className="mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" /> Contacts
              {validContacts.length > 0 && (
                <Badge variant="secondary" className="text-xs">{validContacts.length} valid</Badge>
              )}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors font-medium"
                data-testid="csv-upload-btn"
              >
                <Upload className="h-3.5 w-3.5" /> Upload CSV
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleCSVUpload}
              />
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Column headers */}
          <div className="grid grid-cols-[1fr_1fr_32px] gap-2 mb-2">
            <p className="text-xs text-muted-foreground font-medium px-1">Name</p>
            <p className="text-xs text-muted-foreground font-medium px-1">Phone Number</p>
            <div />
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {contacts.map((row, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_32px] gap-2 items-center">
                <Input
                  placeholder="Full name"
                  value={row.name}
                  onChange={e => updateRow(i, 'name', e.target.value)}
                  className="text-sm h-8"
                />
                <Input
                  placeholder="+1 555 000 0000"
                  value={row.phone}
                  onChange={e => updateRow(i, 'phone', e.target.value)}
                  className="text-sm h-8 font-mono"
                />
                <button
                  onClick={() => removeRow(i)}
                  className="h-8 w-8 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                  disabled={contacts.length === 1}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={addRow}
            className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors font-medium mt-3"
            data-testid="add-row-btn"
          >
            <Plus className="h-3.5 w-3.5" /> Add contact
          </button>

          <p className="text-xs text-muted-foreground mt-3">
            CSV format: columns must be <code className="bg-muted px-1 rounded">Name</code> and <code className="bg-muted px-1 rounded">Phone</code>
          </p>
        </CardContent>
      </Card>

      {/* Script preview */}
      <Card className="mb-5 border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <p className="text-xs font-semibold text-primary mb-2 uppercase tracking-wide">Aria\'s Call Script (Fixed)</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p><span className="font-medium text-foreground">Greeting:</span> "Hi [Name], this is Aria from {companyName || '[Company]'}. Got 30 seconds for one quick question?"</p>
            <p><span className="font-medium text-foreground">Question:</span> "We\'re reaching out to people who might be interested in [campaign topic]. Is that on your radar?"</p>
            <p><span className="font-medium text-foreground">Outcome:</span> Classifies as <span className="text-green-600 dark:text-green-400 font-medium">Interested</span>, <span className="text-red-500 font-medium">Not Interested</span>, or <span className="text-yellow-600 dark:text-yellow-400 font-medium">Unclear</span></p>
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={handleLaunch}
        disabled={loading || !canLaunch}
        className="w-full gap-2"
        size="lg"
        data-testid="launch-campaign-btn"
      >
        {loading ? (
          <><Loader2 className="h-4 w-4 animate-spin" /> Launching Campaign...</>
        ) : (
          <><Play className="h-4 w-4" /> Launch Campaign &bull; {validContacts.length} contact{validContacts.length !== 1 ? 's' : ''}</>
        )}
      </Button>
    </div>
  );
}
