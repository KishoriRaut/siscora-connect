import { Database } from './database.types';

declare global {
  type SupabaseClient = ReturnType<typeof import('@/lib/supabase/server').createClient>;
  type Database = Database;
}
