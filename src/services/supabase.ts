import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Basic validation (makes sure you know if env is missing)
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn(
        "Supabase environment variables are missing! Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
    );
}

export const supabase: SupabaseClient | null =
    SUPABASE_URL && SUPABASE_ANON_KEY
        ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        : null;
