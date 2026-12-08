import { supabase } from './supabase';

export const authService = {
  async signUp(email, password, fullName, phoneNumber) {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email, password,
    });
    if (authError) throw authError;
    
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        email,
        full_name: fullName,
        phone_number: phoneNumber,
        subscription_status: 'trial',
        trial_end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
    if (profileError) throw profileError;
    return authData;
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email, password,
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  },
};
