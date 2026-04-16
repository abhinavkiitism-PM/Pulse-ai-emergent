import React, { useState, useRef, useEffect } from 'react';
import { X, Send, MessageCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TYPE_STARTERS = {
  cohort: ['Who are the most underserved users?', 'How should I prioritize these cohorts?', 'What recruitment channels work best?'],
  plan: ['What follow-up questions should I add?', 'How can I avoid leading questions?', 'What topics am I missing?'],
  simulate: ['Which persona gave the most surprising response?', 'What patterns emerge across personas?', 'What would a skeptical user say?'],
  wrapup: ['What should I build first based on this?', 'Are there any contradictions in the themes?', 'How does this compare to typical findings?'],
  explore: ['What is driving the negative sentiment?', 'How can we improve our score?', 'What do competitors do better?'],
  competitive: ['Where are our biggest gaps?', 'What should we copy from competitors?', 'Which opportunity should we pursue first?'],
  'what-next': ['Why is feature #1 ranked highest?', 'Can you write a full PRD for feature #2?', 'What is the implementation timeline?'],
  'pmf-audit': ['What does this score mean for fundraising?', 'Which dimension should we improve first?', 'What would move our score above 80?'],
  default: ['Tell me more about these insights', 'What should be our next step?', 'Summarize the key findings'],
};

function ChatMessage({ msg }) {
  return (
    <div className={cn('flex gap-2 mb-3', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
      {msg.role === 'assistant' && (
        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Sparkles className="w-3 h-3 text-primary" />
        </div>
      )}
      <div
        className={cn(
          'max-w-[85%] rounded-xl px-3 py-2 text-sm',
          msg.role === 'user'
            ? 'bg-primary text-primary-foreground ml-auto'
            : 'bg-muted text-foreground'
        )}
      >
        <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
      </div>
    </div>
  );
}

export default function ChatWithContext({ context, isOpen, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const starters = TYPE_STARTERS[context?.type] || TYPE_STARTERS.default;

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post(`${API}/chat`, {
        context: context || {},
        messages: messages,
        newMessage: text,
      });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-40 md:hidden"
        onClick={onClose}
      />
      {/* Panel */}
      <div
        className={cn(
          'fixed right-0 top-0 h-full bg-card border-l border-border shadow-2xl z-50',
          'flex flex-col',
          'w-full md:w-[380px]'
        )}
        data-testid="chat-panel"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">Chat with Pulse AI</p>
              <p className="text-xs text-muted-foreground capitalize">{context?.type || 'General'} context loaded</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          {messages.length === 0 ? (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Suggested questions</p>
              {starters.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="w-full text-left text-sm p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-accent transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          ) : (
            <div>
              {messages.map((msg, i) => (
                <ChatMessage key={i} msg={msg} />
              ))}
              {loading && (
                <div className="flex gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-3 h-3 text-primary" />
                  </div>
                  <div className="bg-muted rounded-xl px-3 py-2">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </ScrollArea>

        {/* Input */}
        <div className="p-4 border-t border-border flex-shrink-0">
          <div className="flex gap-2">
            <Textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your analysis..."
              className="resize-none min-h-[44px] max-h-[120px] text-sm"
              rows={1}
              data-testid="chat-input"
            />
            <Button
              size="icon"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="flex-shrink-0 h-11 w-11"
              data-testid="chat-send-btn"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5">Press Enter to send, Shift+Enter for new line</p>
        </div>
      </div>
    </>
  );
}
