import React, { useState } from 'react';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import AnalysisProgressBar from '@/components/AnalysisProgressBar';
import { CopyButton } from '@/components/CopyButton';
import SendToSlack from '@/components/SendToSlack';
import { useSessionSaver } from '@/hooks/useSessionSaver';
import { useToast } from '@/hooks/use-toast';
import { TrendingUp, TrendingDown, X, Plus, Search } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function ReviewAnalysis() {
  const [inputs, setInputs] = useState({ productName: '', reviews: '', timePeriod: 'last 6 months' });
  const [outputs, setOutputs] = useState(null);
  const [loading, setLoading] = useState(false);
  const { saveSession } = useSessionSaver();
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!inputs.reviews.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/generate`, { type: 'explore', input: inputs });
      setOutputs(res.data);
      await saveSession('explore', inputs, res.data);
      toast({ title: 'Analysis complete!' });
    } catch (e) {
      toast({ title: 'Error', description: e.response?.data?.detail || 'Analysis failed.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const getSlackContent = () => {
    if (!outputs) return '';
    const pos = outputs.positiveThemes?.slice(0, 3).map(t => `+ ${t.theme} (${t.percentage}%)`).join('\n') || '';
    const neg = outputs.negativeThemes?.slice(0, 3).map(t => `- ${t.theme} (${t.percentage}%)`).join('\n') || '';
    return `*Pulse — Review Analysis: ${inputs.productName || 'Product'}*\n\n${outputs.summary}\n\n*Positive Themes:*\n${pos}\n\n*Negative Themes:*\n${neg}`;
  };

  return (
    <div className="space-y-5">
      <div className="section-output">
        <h3 className="text-sm font-semibold mb-3">Review Analysis Input</h3>
        <div className="space-y-3">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Product Name</Label>
            <Input placeholder="e.g., Notion, Linear, Figma" value={inputs.productName}
              onChange={e => setInputs({ ...inputs, productName: e.target.value })} className="text-sm"
              data-testid="explore-product-name" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Reviews / Feedback *</Label>
            <Textarea placeholder="Paste app store reviews, user feedback, support tickets, NPS comments..." value={inputs.reviews}
              onChange={e => setInputs({ ...inputs, reviews: e.target.value })}
              className="min-h-[140px] text-sm resize-none" data-testid="explore-reviews" />
          </div>
          <Button onClick={handleGenerate} disabled={loading || !inputs.reviews.trim()} className="w-full" data-testid="explore-analyze-btn">
            {loading ? 'Analyzing...' : 'Analyze Reviews'}
          </Button>
        </div>
      </div>

      {loading && <AnalysisProgressBar messages={['Reading reviews...', 'Detecting sentiment...', 'Clustering themes...', 'Building trend data...']} />}

      {outputs && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Review Analysis</h3>
            <div className="flex items-center gap-2">
              <SendToSlack getContent={getSlackContent} />
              <CopyButton text={JSON.stringify(outputs, null, 2)} />
            </div>
          </div>

          <div className="p-4 bg-muted/40 rounded-lg">
            <p className="text-sm text-foreground leading-relaxed">{outputs.summary}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="section-output">
              <p className="text-xs font-medium mb-3 flex items-center gap-1.5 text-green-600 dark:text-green-400">
                <TrendingUp className="h-3.5 w-3.5" /> Positive Themes
              </p>
              <div className="space-y-2">
                {outputs.positiveThemes?.map((t, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-foreground">{t.theme}</span>
                      <span className="text-muted-foreground">{t.percentage}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-green-500" style={{ width: `${t.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="section-output">
              <p className="text-xs font-medium mb-3 flex items-center gap-1.5 text-red-500 dark:text-red-400">
                <TrendingDown className="h-3.5 w-3.5" /> Negative Themes
              </p>
              <div className="space-y-2">
                {outputs.negativeThemes?.map((t, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-foreground">{t.theme}</span>
                      <span className="text-muted-foreground">{t.percentage}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-red-500" style={{ width: `${t.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {outputs.sentimentTrend?.length > 0 && (
            <div className="section-output">
              <p className="text-xs font-medium mb-3">Sentiment Trend</p>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={outputs.sentimentTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3, fill: 'hsl(var(--primary))' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CompetitiveResearch() {
  const [yourProduct, setYourProduct] = useState('');
  const [keyFeatures, setKeyFeatures] = useState('');
  const [competitors, setCompetitors] = useState(['', '']);
  const [outputs, setOutputs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const { saveSession } = useSessionSaver();
  const { toast } = useToast();

  const fetchSuggestions = async () => {
    if (!yourProduct.trim()) return;
    setLoadingSuggestions(true);
    try {
      const res = await axios.post(`${API}/suggest-competitors`, { appName: yourProduct });
      setSuggestions(res.data.competitors || []);
    } catch (e) {} finally { setLoadingSuggestions(false); }
  };

  const handleGenerate = async () => {
    const validComps = competitors.filter(c => c.trim());
    if (!yourProduct.trim() || validComps.length === 0) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/generate`, {
        type: 'competitive',
        input: { yourProduct, keyFeatures, competitors: validComps },
      });
      setOutputs(res.data);
      await saveSession('competitive', { yourProduct, keyFeatures, competitors: validComps }, res.data);
      toast({ title: 'Competitive analysis ready!' });
    } catch (e) {
      toast({ title: 'Error', description: 'Analysis failed.', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  const getSlackContent = () => {
    if (!outputs) return '';
    const strengths = outputs.swot?.strengths?.slice(0, 2).map(s => `• ${s}`).join('\n') || '';
    const weaknesses = outputs.swot?.weaknesses?.slice(0, 2).map(w => `• ${w}`).join('\n') || '';
    return `*Pulse — Competitive Analysis: ${yourProduct}*\n\n${outputs.strategicSummary}\n\n*Strengths:*\n${strengths}\n\n*Weaknesses:*\n${weaknesses}`;
  };

  return (
    <div className="space-y-5">
      <div className="section-output">
        <h3 className="text-sm font-semibold mb-3">Competitive Research Setup</h3>
        <div className="space-y-3">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Your Product *</Label>
            <div className="flex gap-2">
              <Input placeholder="Your product name" value={yourProduct}
                onChange={e => setYourProduct(e.target.value)} className="text-sm" data-testid="comp-your-product" />
              <Button variant="outline" size="sm" onClick={fetchSuggestions} disabled={loadingSuggestions || !yourProduct.trim()} className="text-xs flex-shrink-0">
                {loadingSuggestions ? '...' : 'Suggest'}
              </Button>
            </div>
          </div>

          {suggestions.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-1.5">Suggested competitors (click to add):</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s, i) => (
                  <button key={i} onClick={() => {
                    const empty = competitors.findIndex(c => !c.trim());
                    if (empty !== -1) {
                      const updated = [...competitors]; updated[empty] = s; setCompetitors(updated);
                    } else {
                      setCompetitors([...competitors, s]);
                    }
                  }} className="text-xs px-2.5 py-1 rounded-full bg-accent text-accent-foreground border border-border hover:border-primary/50 transition-colors">
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Competitors *</Label>
            <div className="space-y-2">
              {competitors.map((c, i) => (
                <div key={i} className="flex gap-2">
                  <Input placeholder={`Competitor ${i + 1}`} value={c}
                    onChange={e => { const u = [...competitors]; u[i] = e.target.value; setCompetitors(u); }}
                    className="text-sm" />
                  <Button variant="ghost" size="icon" onClick={() => setCompetitors(competitors.filter((_, j) => j !== i))} className="h-9 w-9 flex-shrink-0">
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => setCompetitors([...competitors, ''])} className="text-xs">
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Competitor
              </Button>
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Your Key Features</Label>
            <Textarea placeholder="List your product's main features..." value={keyFeatures}
              onChange={e => setKeyFeatures(e.target.value)} className="min-h-[60px] text-sm resize-none" />
          </div>

          <Button onClick={handleGenerate} disabled={loading || !yourProduct.trim() || !competitors.some(c => c.trim())} className="w-full" data-testid="comp-analyze-btn">
            {loading ? 'Analyzing...' : 'Run Competitive Analysis'}
          </Button>
        </div>
      </div>

      {loading && <AnalysisProgressBar messages={['Researching competitors...', 'Building SWOT analysis...', 'Comparing features...', 'Generating strategy...']} />}

      {outputs && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Competitive Analysis</h3>
            <div className="flex items-center gap-2">
              <SendToSlack getContent={getSlackContent} />
              <CopyButton text={JSON.stringify(outputs, null, 2)} />
            </div>
          </div>

          <div className="p-4 bg-muted/40 rounded-lg">
            <p className="text-sm text-foreground leading-relaxed">{outputs.strategicSummary}</p>
          </div>

          {/* SWOT */}
          {outputs.swot && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'strengths', label: 'Strengths', light: 'text-green-600', dark: 'dark:text-green-400', bg: 'bg-green-500/5 dark:bg-green-500/10 border-green-500/20' },
                { key: 'weaknesses', label: 'Weaknesses', light: 'text-red-500', dark: 'dark:text-red-400', bg: 'bg-red-500/5 dark:bg-red-500/10 border-red-500/20' },
                { key: 'opportunities', label: 'Opportunities', light: 'text-blue-600', dark: 'dark:text-blue-400', bg: 'bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20' },
                { key: 'threats', label: 'Threats', light: 'text-amber-600', dark: 'dark:text-amber-400', bg: 'bg-amber-500/5 dark:bg-amber-500/10 border-amber-500/20' },
              ].map(({ key, label, light, dark, bg }) => (
                <div key={key} className={`p-3 rounded-lg border ${bg}`}>
                  <p className={`text-xs font-semibold mb-2 ${light} ${dark}`}>{label}</p>
                  <ul className="space-y-1">
                    {outputs.swot[key]?.map((item, i) => (
                      <li key={i} className="text-xs text-foreground">• {item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Theme comparison chart */}
          {outputs.themeComparison?.length > 0 && (
            <div className="section-output">
              <p className="text-xs font-medium mb-3">Theme Comparison</p>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={outputs.themeComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="theme" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Legend />
                  <Bar dataKey="yourScore" name="Yours" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="competitorAvg" name="Competitor Avg" fill="hsl(var(--muted-foreground))" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Explore() {
  const [mode, setMode] = useState('review');

  return (
    <div className="min-h-full bg-background">
      {/* Page header */}
      <div className="border-b border-border bg-card px-6 py-5">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2.5 mb-0.5">
            <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
              <Search className="h-4 w-4 text-violet-500" />
            </div>
            <h2 className="text-base font-bold text-foreground">Explore</h2>
          </div>
          <p className="text-sm text-muted-foreground ml-[36px]">Analyze reviews and benchmark against competitors.</p>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
        {/* Mode toggle */}
        <div className="flex gap-1.5 mb-6 p-1 bg-muted/50 rounded-xl w-fit">
          <button
            onClick={() => setMode('review')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              mode === 'review' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="review-mode-btn"
          >
            Review Analysis
          </button>
          <button
            onClick={() => setMode('competitive')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              mode === 'competitive' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="competitive-mode-btn"
          >
            Competitive Research
          </button>
        </div>

        {mode === 'review' ? <ReviewAnalysis /> : <CompetitiveResearch />}
      </div>
    </div>
  );
}
