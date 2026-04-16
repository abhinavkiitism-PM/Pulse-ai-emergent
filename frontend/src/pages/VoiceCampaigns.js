import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import {
  Phone, Upload, Plus, Trash2, Play, Users,
  Building2, CheckCircle2, AlertCircle, Loader2, ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const header = lines[0].toLowerCase();
  const cols = header.split(',');
  const nameIdx = cols.findIndex(h => h.includes('name'));
  const phoneIdx = cols.findIndex(h => h.includes('phone') || h.includes('number'));
  if (nameIdx === -1 || phoneIdx === -1) return [];
  return lines.slice(1)
    .map(line => {
      const parts = line.split(',').map(c => c.replace(/"/g, '').trim());
      return { name: parts[nameIdx] || '', phone: parts[phoneIdx] || '' };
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
  const [loading, setLoading] = useState(false);
  const [launched, setLaunched] = useState(null);
  const [phoneNumbers, setPhoneNumbers] = useState([]);
  const [selectedPhoneId, setSelectedPhoneId] = useState('');
  const [loadingPhones, setLoadingPhones] = useState(true);
  const [phoneError, setPhoneError] = useState(false);
  const [campaignTopic, setCampaignTopic] = useState('');

  const fetchPhones = async () => {
    setLoadingPhones(true);
    setPhoneError(false);
    try {
      const res = await axios.get(`${API}/voice/phone-numbers`, { timeout: 15000 });
      const phones = res.data?.data || [];
      setPhoneNumbers(phones);
      if (phones.length > 0) {
        // Prefer active phone numbers, fallback to any
        const active = phones.find(p => p.isActive) || phones[0];
        setSelectedPhoneId(active._id);
      } else {
        setPhoneError(true);
      }
    } catch (e) {
      console.error('Failed to fetch phone numbers:', e);
      setPhoneError(true);
    } finally {
      setLoadingPhones(false);
    }
  };

  // Fetch available phone numbers on mount
  useEffect(() => {
    fetchPhones();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
        toast({ title: 'CSV parse error', description: 'Ensure columns are Name and Phone/Phone Number.', variant: 'destructive' });
        return;
      }
      setContacts(parsed);
      toast({ title: `${parsed.length} contacts loaded from CSV` });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const validContacts = contacts.filter(c => c.name.trim() && c.phone.trim());
  // Allow launch even if phone number fetch failed — backend will auto-detect
  const canLaunch = campaignName.trim() && companyName.trim() && campaignTopic.trim() && validContacts.length > 0 && !loadingPhones;

  const handleLaunch = async () => {
    if (!canLaunch) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/voice/campaigns`, {
        user_id: user?.id,
        campaign_name: campaignName,
        company_name: companyName,
        campaign_topic: campaignTopic || campaignName,
        contacts: validContacts,
        phone_number_id: selectedPhoneId || undefined,
      });
      setLaunched(res.data);
      toast({ title: '\u2705 Campaign launched!', description: `${res.data.contacts_count} contacts queued for calling.` });
    } catch (e) {
      const detail = e.response?.data?.detail || 'Could not start campaign.';
      toast({ title: 'Launch failed', description: detail, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setLaunched(null);
    setCampaignName('');
    setCompanyName('');
    setCampaignTopic('');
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

      {/* Phone number status */}
      {loadingPhones ? (
        <div className="mb-4 p-3 bg-muted/40 border border-border rounded-lg flex items-center gap-2.5 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin flex-shrink-0" />
          Loading your outbound phone numbers...
        </div>
      ) : phoneNumbers.length === 0 ? (
        <div className="mb-4 p-3.5 bg-amber-500/10 border border-amber-500/25 rounded-lg flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Could not load phone numbers</p>
              <p className="text-xs text-amber-600 dark:text-amber-300 mt-0.5">
                {phoneError
                  ? 'Connection error. Click Retry to try again.'
                  : <>No number at <a href="https://atoms.smallest.ai/dashboard" target="_blank" rel="noopener noreferrer" className="underline font-medium">atoms.smallest.ai</a> → Phone Numbers</>
                }
              </p>
            </div>
          </div>
          <button
            onClick={fetchPhones}
            className="text-xs font-medium text-amber-700 dark:text-amber-400 border border-amber-500/40 px-2.5 py-1 rounded hover:bg-amber-500/10 transition-colors flex-shrink-0"
          >
            Retry
          </button>
        </div>
      ) : null}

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

          {/* Phone number selector */}
          {phoneNumbers.length > 0 && (
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Outbound Phone Number</Label>
              <Select value={selectedPhoneId} onValueChange={setSelectedPhoneId}>
                <SelectTrigger className="text-sm h-9">
                  <SelectValue placeholder="Select phone number" />
                </SelectTrigger>
                <SelectContent>
                  {phoneNumbers.map(p => (
                    <SelectItem key={p._id} value={p._id}>
                      {p.attributes?.phoneNumber || p._id}
                      {p.isActive ? '' : ' (inactive)'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Campaign topic */}
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">
              Campaign Topic / Qualifying Question *
            </Label>
            <Input
              placeholder="e.g., AI tools for your product team, enterprise SaaS solutions..."
              value={campaignTopic}
              onChange={e => setCampaignTopic(e.target.value)}
              className="text-sm"
              data-testid="campaign-topic"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Aria will say: "We're reaching out to people who might be interested in <strong>{campaignTopic || '[your topic]'}</strong>. Is that on your radar?"
            </p>
          </div>

          {/* Live script preview */}
          <div className="p-3 bg-muted/40 rounded-lg border border-border">
            <p className="text-xs font-semibold text-foreground mb-2">Live Script Preview</p>
            <div className="space-y-1 text-xs text-muted-foreground leading-relaxed">
              <p>
                <span className="font-medium text-foreground">Greeting: </span>
                &ldquo;Hi [Name], this is Aria calling from{' '}
                <span className={`font-semibold ${companyName ? 'text-primary' : 'text-amber-500'}`}>
                  {companyName || '⚠ [Company Name not set]'}
                </span>.
                I hope I&apos;m not catching you at a bad time — I&apos;ll keep this really quick...&rdquo;
              </p>
              <p>
                <span className="font-medium text-foreground">Question: </span>
                &ldquo;We&apos;re reaching out to people who might be interested in{' '}
                <span className={`font-semibold ${campaignTopic ? 'text-primary' : 'text-amber-500'}`}>
                  {campaignTopic || '⚠ [Campaign Topic not set]'}
                </span>.
                Is that on your radar?&rdquo;
              </p>
            </div>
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
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors font-medium"
              data-testid="csv-upload-btn"
            >
              <Upload className="h-3.5 w-3.5" /> Upload CSV
            </button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSVUpload} />

          {/* Column headers */}
          <div className="grid grid-cols-[1fr_1fr_32px] gap-2 mb-2">
            <p className="text-xs text-muted-foreground font-medium px-1">Name</p>
            <p className="text-xs text-muted-foreground font-medium px-1">Phone (E.164 format)</p>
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
            Phone format: <code className="bg-muted px-1 rounded">+14155551234</code> (E.164 with country code)
            &nbsp;&bull;&nbsp; CSV columns: <code className="bg-muted px-1 rounded">Name</code> and <code className="bg-muted px-1 rounded">Phone</code>
          </p>
        </CardContent>
      </Card>

      {/* Script outcome */}
      <div className="mb-5 p-3.5 bg-muted/40 rounded-lg border border-border text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Call outcome: </span>
        Aria classifies each call as{' '}
        <span className="text-green-600 dark:text-green-400 font-semibold">Interested</span>,{' '}
        <span className="text-red-500 font-semibold">Not Interested</span>, or{' '}
        <span className="text-yellow-600 dark:text-yellow-400 font-semibold">Unclear</span>{' '}
        — all logged in Call Analytics.
      </div>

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
