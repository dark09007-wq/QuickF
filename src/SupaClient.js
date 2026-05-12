import {createClient} from '@supabase/supabase-js'

const supabaseURL = process.env.VITE_SUPABASE_url
const supabaseAnonKey = process.env.VITE_SUPABASE_anon_key

export const supabase = createClient(supabaseURL, supabaseAnonKey)