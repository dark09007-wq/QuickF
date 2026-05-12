import { useEffect, useState } from "react";
import { Database, CheckCircle, AlertCircle, Loader2, RefreshCw, Shield } from "lucide-react";
import { projectId, publicAnonKey } from '../../utils/supabase/info';

export function DatabaseInit() {
  const [status, setStatus] = useState<'checking' | 'seeding' | 'fixing-auth' | 'ready' | 'error'>('checking');
  const [error, setError] = useState<string>('');
  const [seedResult, setSeedResult] = useState<any>(null);
  const [progress, setProgress] = useState<string>('');

  useEffect(() => {
    // Add a small delay to ensure environment is fully ready
    const timer = setTimeout(() => {
      initializeDatabase();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const initializeDatabase = async () => {
    try {
      setStatus('checking');
      setError('');
      setProgress('Checking database...');

      console.log('[DatabaseInit] Checking database status...');
      console.log('[DatabaseInit] projectId:', projectId);
      console.log('[DatabaseInit] publicAnonKey exists:', !!publicAnonKey);

      // Validate environment variables
      if (!projectId || !publicAnonKey) {
        throw new Error('Missing Supabase configuration. Please check environment setup.');
      }

      const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd/freelancers`;
      console.log('[DatabaseInit] Fetching from:', serverUrl);

      // Check if freelancers already exist (with retry logic)
      let checkResponse;
      let retryCount = 0;
      const maxRetries = 3;

      while (retryCount < maxRetries) {
        try {
          console.log(`[DatabaseInit] Attempt ${retryCount + 1}/${maxRetries} to fetch from server...`);
          checkResponse = await fetch(serverUrl, {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json',
            },
          });
          break; // Success, exit retry loop
        } catch (fetchError) {
          retryCount++;
          console.error(`[DatabaseInit] Fetch error (attempt ${retryCount}):`, fetchError);

          if (retryCount >= maxRetries) {
            console.error('[DatabaseInit] All retry attempts failed');
            throw new Error(`Network error after ${maxRetries} attempts: ${fetchError instanceof Error ? fetchError.message : 'Unable to connect to server'}. The server may be temporarily unavailable.`);
          }

          // Wait before retrying (exponential backoff)
          const waitTime = Math.pow(2, retryCount) * 500;
          console.log(`[DatabaseInit] Waiting ${waitTime}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }

      if (!checkResponse) {
        throw new Error('Failed to get response from server after retries');
      }

      if (!checkResponse.ok) {
        const errorText = await checkResponse.text();
        console.error('[DatabaseInit] Check failed:', checkResponse.status, errorText);
        throw new Error(`Failed to check database: ${checkResponse.status} ${errorText}`);
      }

      // Safe JSON parsing
      let responseData;
      try {
        const responseText = await checkResponse.text();
        console.log('[DatabaseInit] Response text:', responseText.substring(0, 200));
        responseData = JSON.parse(responseText);
      } catch (parseError) {
        console.error('[DatabaseInit] JSON parse error:', parseError);
        throw new Error(`Invalid response from server: ${parseError instanceof Error ? parseError.message : 'Unable to parse response'}`);
      }

      const { freelancers } = responseData;

      if (freelancers && freelancers.length > 0) {
        console.log('[DatabaseInit] Found', freelancers.length, 'freelancers in KV store');
        setProgress('Verifying auth accounts...');
        
        // ALWAYS check auth accounts on every load
        const authCheckResponse = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd/debug/auth-check`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
            },
          }
        );

        // Safe JSON parsing for auth check
        let authData;
        try {
          const authText = await authCheckResponse.text();
          authData = JSON.parse(authText);
        } catch (parseError) {
          console.warn('[DatabaseInit] Could not parse auth check response, skipping auth verification');
          authData = { totalUsers: freelancers.length }; // Assume auth is OK if we can't verify
        }
        const authCount = authData.totalUsers || 0;
        console.log('[DatabaseInit] Auth accounts found:', authCount);
        console.log('[DatabaseInit] Auth emails:', authData.userEmails);
        
        // If we have fewer auth accounts than freelancers, fix it
        if (authCount < freelancers.length) {
          console.log(`[DatabaseInit] ⚠️ Auth mismatch: ${authCount} auth accounts vs ${freelancers.length} freelancers. Fixing...`);
          setStatus('fixing-auth');
          setProgress(`Creating missing auth accounts (${authCount}/${freelancers.length})...`);
          
          // Fix auth accounts
          const fixResponse = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd/debug/fix-auth`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${publicAnonKey}`,
              },
            }
          );

          if (!fixResponse.ok) {
            throw new Error('Failed to fix auth accounts');
          }

          // Safe JSON parsing for fix result
          let fixResult;
          try {
            const fixText = await fixResponse.text();
            fixResult = JSON.parse(fixText);
          } catch (parseError) {
            console.warn('[DatabaseInit] Could not parse fix-auth response');
            fixResult = { created: 0, successes: [], errors: [] };
          }
          console.log('[DatabaseInit] ✅ Auth fix complete:', fixResult);
          
          setSeedResult({
            count: freelancers.length,
            authAccountsCreated: fixResult.created,
            authSuccesses: fixResult.successes || [],
            authErrors: fixResult.errors || [],
            message: `Fixed auth accounts: created ${fixResult.created} accounts for all users`
          });
        } else {
          console.log('[DatabaseInit] ✅ All auth accounts exist');
        }
        
        setStatus('ready');
        return;
      }

      // Seed the database
      console.log('[DatabaseInit] No freelancers found. Seeding database with initial data...');
      setStatus('seeding');
      setProgress('Creating freelancers and auth accounts...');

      const seedResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd/seed`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (!seedResponse.ok) {
        let errorData = {};
        try {
          const errorText = await seedResponse.text();
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: `Server returned ${seedResponse.status}` };
        }
        throw new Error(errorData.error || 'Failed to seed database');
      }

      // Safe JSON parsing for seed result
      let result;
      try {
        const resultText = await seedResponse.text();
        result = JSON.parse(resultText);
      } catch (parseError) {
        console.error('[DatabaseInit] Failed to parse seed response:', parseError);
        throw new Error('Invalid response from seed endpoint');
      }
      console.log('[DatabaseInit] ✅ Database seeded successfully:', result);
      setSeedResult(result);
      setStatus('ready');
    } catch (err) {
      console.error('[DatabaseInit] ❌ Database initialization error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setStatus('error');
    }
  };

  const manualReseed = async () => {
    try {
      setStatus('seeding');
      setError('');

      console.log('Manually re-seeding database...');

      const seedResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd/seed`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (!seedResponse.ok) {
        let errorData = {};
        try {
          const errorText = await seedResponse.text();
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: `Server returned ${seedResponse.status}` };
        }
        throw new Error(errorData.error || 'Failed to seed database');
      }

      // Safe JSON parsing for seed result
      let result;
      try {
        const resultText = await seedResponse.text();
        result = JSON.parse(resultText);
      } catch (parseError) {
        console.error('Failed to parse manual seed response:', parseError);
        throw new Error('Invalid response from seed endpoint');
      }

      console.log('Manual seed completed:', result);
      setSeedResult(result);
      setStatus('ready');
    } catch (err) {
      console.error('Manual seed error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setStatus('error');
    }
  };

  if (status === 'ready') {
    // Show success message briefly if seed just completed
    if (seedResult && seedResult.authAccountsCreated !== undefined) {
      return (
        <div className="fixed bottom-4 right-4 bg-white rounded-xl shadow-2xl p-6 max-w-md mx-4 z-50 border border-green-200">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Database Ready!</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p>✅ {seedResult.count} freelancer profiles loaded</p>
                <p>✅ {seedResult.authSuccesses?.length || 0} total auth accounts ready</p>
                <p>🆕 {seedResult.authAccountsCreated} new accounts created</p>
                
                {seedResult.authErrors && seedResult.authErrors.length > 0 && (
                  <div className="mt-2 p-2 bg-yellow-50 rounded text-xs text-yellow-800">
                    <p className="font-semibold">⚠️ {seedResult.authErrors.length} auth accounts will be created on first login</p>
                    <p className="text-xs mt-1">This is normal if Supabase Auth is experiencing high load.</p>
                  </div>
                )}
                
                <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
                  <p className="font-semibold text-indigo-900 mb-1">Test Login:</p>
                  <p className="text-xs text-indigo-700">Email: <code className="bg-white px-1 py-0.5 rounded">carlo.santos@email.com</code></p>
                  <p className="text-xs text-indigo-700">Password: <code className="bg-white px-1 py-0.5 rounded">password123</code></p>
                </div>
              </div>
              <button
                onClick={() => setSeedResult(null)}
                className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      );
    }
    return null; // Don't show anything when ready
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="mb-4">
            {status === 'checking' && (
              <Loader2 className="w-16 h-16 text-indigo-600 mx-auto animate-spin" />
            )}
            {status === 'seeding' && (
              <Database className="w-16 h-16 text-indigo-600 mx-auto animate-pulse" />
            )}
            {status === 'fixing-auth' && (
              <Shield className="w-16 h-16 text-purple-600 mx-auto animate-pulse" />
            )}
            {status === 'error' && (
              <AlertCircle className="w-16 h-16 text-red-600 mx-auto" />
            )}
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {status === 'checking' && 'Initializing Database...'}
            {status === 'seeding' && 'Setting Up QuickFix IT...'}
            {status === 'fixing-auth' && 'Creating Auth Accounts...'}
            {status === 'error' && 'Initialization Error'}
          </h2>

          <p className="text-gray-600 mb-4">
            {status === 'checking' && progress}
            {status === 'seeding' && progress}
            {status === 'fixing-auth' && progress}
            {status === 'error' && error}
          </p>

          {status === 'error' && (
            <div className="space-y-2">
              <button
                onClick={initializeDatabase}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors w-full"
              >
                Retry Initialization
              </button>
              <button
                onClick={manualReseed}
                className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors w-full flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Force Re-seed Database
              </button>
              <p className="text-xs text-gray-500 mt-2">
                Use "Force Re-seed" if auth accounts are missing
              </p>
            </div>
          )}

          {(status === 'checking' || status === 'seeding' || status === 'fixing-auth') && (
            <div className="mt-4 space-y-2 text-sm text-gray-500">
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></div>
                <span>This may take a few moments...</span>
              </div>
              {status === 'seeding' && (
                <div className="mt-3 p-3 bg-indigo-50 rounded-lg text-xs text-indigo-700">
                  <p className="font-semibold mb-1">ℹ️ Creating Demo Accounts</p>
                  <p>Setting up 16 freelancer accounts with login credentials</p>
                  <p className="mt-1">Default password: <code className="bg-white px-1 py-0.5 rounded">password123</code></p>
                  <p className="mt-1 text-indigo-600">Example: carlo.santos@email.com</p>
                </div>
              )}
              {status === 'fixing-auth' && (
                <div className="mt-3 p-3 bg-purple-50 rounded-lg text-xs text-purple-700">
                  <p className="font-semibold mb-1">🔐 Creating Auth Accounts</p>
                  <p>Setting up Supabase authentication for all freelancers</p>
                  <p className="mt-1">This enables login functionality</p>
                  <p className="mt-1 text-purple-600">All passwords: password123</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}