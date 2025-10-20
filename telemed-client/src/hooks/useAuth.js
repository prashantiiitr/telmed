import { useEffect, useState } from 'react';
import api from '../services/api';

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchMe() {
    try {
      const res = await api.get('/api/auth/me');
      setUser(res.data.user || null);
    } catch (e) {
      setUser(null);
    } finally { setLoading(false); }
  }

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return setLoading(false);
    fetchMe();
  }, []);

  return { user, setUser, loading, fetchMe };
}
