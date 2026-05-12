// Supabase client configuration
// This file provides a centralized Supabase client with error handling

import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

if (!projectId || !publicAnonKey) {
  console.error('[SUPABASE] Missing configuration:', { projectId, publicAnonKey });
  throw new Error('Supabase configuration is missing. Please check your environment variables.');
}

const supabaseUrl = `https://${projectId}.supabase.co`;

console.log('[SUPABASE] Initializing client:', {
  url: supabaseUrl,
  hasAnonKey: !!publicAnonKey,
  timestamp: new Date().toISOString()
});

export const supabase = createClient(supabaseUrl, publicAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: window.localStorage, // Only for auth session
    storageKey: 'quickfix-auth-token'
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  },
  global: {
    headers: {
      'x-client-info': 'quickfix-it-web'
    }
  }
});

// Connection health check
export async function checkSupabaseConnection(): Promise<boolean> {
  try {
    console.log('[SUPABASE] Running health check...');

    const { data, error } = await supabase
      .from('_health_check')
      .select('*')
      .limit(1);

    if (error && error.message.includes('does not exist')) {
      // Table doesn't exist but connection works
      console.log('[SUPABASE] ✓ Connection successful (health check table not found, using API)');
      return true;
    }

    if (error) {
      console.error('[SUPABASE] ✗ Connection failed:', error);
      return false;
    }

    console.log('[SUPABASE] ✓ Connection successful');
    return true;
  } catch (err) {
    console.error('[SUPABASE] ✗ Connection error:', err);
    return false;
  }
}

// Error handler for Supabase operations
export function handleSupabaseError(error: any, operation: string): never {
  console.error(`[SUPABASE ERROR] ${operation}:`, error);

  const errorMessage = error?.message || 'Unknown error occurred';
  const errorDetails = {
    operation,
    message: errorMessage,
    code: error?.code,
    details: error?.details,
    hint: error?.hint,
    timestamp: new Date().toISOString()
  };

  console.error('[SUPABASE ERROR DETAILS]', errorDetails);

  throw new Error(`Supabase ${operation} failed: ${errorMessage}`);
}

// Log successful operations
export function logSupabaseSuccess(operation: string, details?: any) {
  console.log(`[SUPABASE SUCCESS] ${operation}`, details || '');
}

export default supabase;
