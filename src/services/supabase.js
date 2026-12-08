import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://fbtxlatmnotmtxwegfno.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZidHhsYXRtbm90bXR4d2VnZm5vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5MjE3ODUsImV4cCI6MjEwMTQ5Nzc4NX0.2hVIaelRiB1iyxtiHEM1GEGeQnxDQMwGVQJQTXeMal0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default supabase;
