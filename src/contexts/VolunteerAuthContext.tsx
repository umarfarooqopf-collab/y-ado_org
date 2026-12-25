import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiPost, apiPostForm, errorText } from '@/lib/api';

// ── Types ──────────────────────────────────────────────────────
export interface Volunteer {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  district?: string | null;
  gender?: string | null;
  skills?: string | null;
  photo_url?: string | null;
  status?: string | null;
  created_at?: string | null;
}

type VolunteerUpdate = Partial<Omit<Volunteer, 'id' | 'created_at'>>;

interface VolunteerAuthContextType {
  volunteer: Volunteer | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: VolunteerUpdate) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  uploadPhoto: (file: File) => Promise<{ success: boolean; error?: string }>;
  loading: boolean;
}

const VolunteerAuthContext = createContext<VolunteerAuthContextType | undefined>(undefined);

type Answer = { volunteer: Volunteer | null };
const call = (action: string, data: Record<string, unknown> = {}) =>
  apiPost<Answer>('volunteer_auth.php', { action, ...data });

/** The login lives in a secure server session; nothing personal is stored in the browser. */
export const VolunteerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Older versions of the site kept the whole profile, password included, in the browser.
    localStorage.removeItem('volunteer');
    call('me')
      .then((r) => setVolunteer(r.volunteer))
      .catch(() => setVolunteer(null))
      .finally(() => setLoading(false));
  }, []);

  const run = async (request: Promise<Partial<Answer>>) => {
    try {
      const r = await request;
      if (r.volunteer) setVolunteer(r.volunteer);
      return { success: true };
    } catch (e) {
      return { success: false, error: errorText(e) };
    }
  };

  const login = (email: string, password: string) => run(call('login', { email, password }));
  const updateProfile = (updates: VolunteerUpdate) => run(call('update_profile', updates));
  const updatePassword = (new_password: string) => run(call('update_password', { new_password }));
  const uploadPhoto = (file: File) => {
    const fd = new FormData();
    fd.append('action', 'upload_photo');
    fd.append('photo', file);
    return run(apiPostForm<Answer>('volunteer_auth.php', fd));
  };
  const logout = async () => {
    await run(call('logout'));
    setVolunteer(null);
  };

  return (
    <VolunteerAuthContext.Provider
      value={{ volunteer, login, logout, updateProfile, updatePassword, uploadPhoto, loading }}
    >
      {children}
    </VolunteerAuthContext.Provider>
  );
};

export const useVolunteerAuth = () => {
  const context = useContext(VolunteerAuthContext);
  if (context === undefined) {
    throw new Error('useVolunteerAuth must be used within a VolunteerAuthProvider');
  }
  return context;
};
