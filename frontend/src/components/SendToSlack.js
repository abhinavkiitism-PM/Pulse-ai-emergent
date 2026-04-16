import React, { useState } from 'react';
import { useSlackConnection } from '@/hooks/useSlackConnection';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

// Slack SVG logo
const SlackLogo = ({ size = 14 }) => (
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

export default function SendToSlack({ getContent, label = 'Send to Slack' }) {
  const { slackConnection, sendToSlack } = useSlackConnection();
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  // Only render if Slack is connected
  if (!slackConnection) return null;

  const handleSend = async () => {
    const content = typeof getContent === 'function' ? getContent() : getContent;
    if (!content) return;
    setSending(true);
    try {
      const result = await sendToSlack(content);
      if (result.success) {
        toast({ title: '✅ Sent to Slack!', description: 'Analysis shared to your channel.' });
      } else {
        toast({ title: 'Slack send failed', description: result.message, variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleSend}
      disabled={sending}
      className="text-xs h-7 gap-1.5 border-border hover:border-[#E01E5A]/40"
      data-testid="send-to-slack-btn"
    >
      <SlackLogo size={13} />
      {sending ? 'Sending...' : label}
    </Button>
  );
}

export { SlackLogo };
