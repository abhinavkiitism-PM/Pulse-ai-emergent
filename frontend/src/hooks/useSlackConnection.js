import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Module-level cache so we don't refetch on every component mount
let cachedConnections = null;
let cacheUserId = null;

export function useSlackConnection() {
  const { user, isGuest } = useAuth();
  const [slackConnection, setSlackConnection] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchConnections = useCallback(async () => {
    if (!user || isGuest) {
      setLoading(false);
      return;
    }
    // Use cache if same user
    if (cachedConnections && cacheUserId === user.id) {
      const slack = cachedConnections.find(c => c.service === 'slack' && c.is_active);
      setSlackConnection(slack || null);
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(`${API}/connections?user_id=${user.id}`);
      cachedConnections = res.data;
      cacheUserId = user.id;
      const slack = res.data.find(c => c.service === 'slack' && c.is_active);
      setSlackConnection(slack || null);
    } catch (e) {
      setSlackConnection(null);
    } finally {
      setLoading(false);
    }
  }, [user, isGuest]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  // Invalidate cache when called
  const invalidateCache = () => {
    cachedConnections = null;
    cacheUserId = null;
    fetchConnections();
  };

  const sendToSlack = useCallback(async (message) => {
    if (!slackConnection) return { success: false, message: 'Slack not connected' };
    try {
      const res = await axios.post(`${API}/connections/${slackConnection.id}/send`, { message });
      return res.data;
    } catch (e) {
      return { success: false, message: e.message };
    }
  }, [slackConnection]);

  return { slackConnection, loading, sendToSlack, invalidateCache };
}
