import axios from 'axios';
import { supabase } from '../../lib/supabase';
import { Config } from '../../constants/config';

export const apiClient = axios.create({
  baseURL: Config.API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Supabase JWT to every request
apiClient.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  if (data.session?.access_token) {
    config.headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  return config;
});

// Redirect to login on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await supabase.auth.signOut();
    }
    return Promise.reject(error);
  }
);
