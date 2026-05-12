import { useState } from "react";
import { Settings, CheckCircle, AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { projectId, publicAnonKey } from '../../utils/supabase/info';

export function AuthDebugPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [authStatus, setAuthStatus] = useState<any>(null);
  const [fixResult, setFixResult] = useState<any>(null);

  const checkAuthAccounts = async () => {
    try {
      setChecking(true);
      setAuthStatus(null);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd/debug/auth-check`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();
      console.log('Auth check result:', data);
      setAuthStatus(data);
    } catch (error) {
      console.error('Auth check error:', error);
      setAuthStatus({ error: String(error) });
    } finally {
      setChecking(false);
    }
  };

  const fixAuthAccounts = async () => {
    try {
      setFixing(true);
      setFixResult(null);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd/debug/fix-auth`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();
      console.log('Fix auth result:', data);
      setFixResult(data);

      // Auto-refresh auth status
      setTimeout(() => checkAuthAccounts(), 1000);
    } catch (error) {
      console.error('Fix auth error:', error);
      setFixResult({ error: String(error) });
    } finally {
      setFixing(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-gray-700 transition-colors z-50"
        title="Auth Debug Panel"
      >
        <Settings className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 bg-white rounded-xl shadow-2xl p-6 max-w-lg w-full mx-4 z-50 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Auth Debug Panel
        </h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-400 hover:text-gray-600 text-xl"
        >
          ×
        </button>
      </div>

      <div className="space-y-3">
        {/* Check Auth Button */}
        <button
          onClick={checkAuthAccounts}
          disabled={checking}
          className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {checking ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Checking...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              Check Auth Accounts
            </>
          )}
        </button>

        {/* Auth Status */}
        {authStatus && (
          <div className="p-3 bg-gray-50 rounded-lg text-sm">
            {authStatus.error ? (
              <div className="text-red-700">
                <p className="font-semibold">❌ Error:</p>
                <p className="text-xs mt-1">{authStatus.error}</p>
              </div>
            ) : (
              <div className="text-gray-700">
                <p className="font-semibold mb-2">✅ Auth Accounts: {authStatus.totalUsers}</p>
                <div className="max-h-32 overflow-y-auto text-xs space-y-1">
                  {authStatus.userEmails?.map((email: string, i: number) => (
                    <div key={i} className="text-gray-600">• {email}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Fix Auth Button */}
        <button
          onClick={fixAuthAccounts}
          disabled={fixing}
          className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {fixing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Fixing Auth...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              Fix Auth Accounts
            </>
          )}
        </button>

        {/* Fix Result */}
        {fixResult && (
          <div className={`p-3 rounded-lg text-sm ${fixResult.error ? 'bg-red-50' : 'bg-green-50'}`}>
            {fixResult.error ? (
              <div className="text-red-700">
                <p className="font-semibold">❌ Fix Failed:</p>
                <p className="text-xs mt-1">{fixResult.error}</p>
              </div>
            ) : (
              <div className="text-green-700">
                <p className="font-semibold mb-2">✅ Auth Accounts Fixed!</p>
                <div className="text-xs space-y-1">
                  <p>🗑️ Deleted: {fixResult.deleted} accounts</p>
                  <p>✨ Created: {fixResult.created} new accounts</p>
                  {fixResult.skipped > 0 && (
                    <p>⚠️ Skipped: {fixResult.skipped} (already exist)</p>
                  )}
                  {fixResult.errors && fixResult.errors.length > 0 && (
                    <div className="mt-2 text-red-700">
                      <p className="font-semibold">Errors ({fixResult.errors.length}):</p>
                      <div className="max-h-20 overflow-y-auto mt-1">
                        {fixResult.errors.map((err: string, i: number) => (
                          <p key={i} className="text-xs">{err}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-xs text-blue-700">
          <p className="font-semibold mb-1">ℹ️ How to use:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Click "Check Auth Accounts" to see current status</li>
            <li>Click "Fix Auth Accounts" to delete all and recreate from database</li>
            <li>Try logging in with: carlo.santos@email.com / password123</li>
          </ol>
        </div>

        <div className="mt-3 p-3 bg-yellow-50 rounded-lg text-xs text-yellow-800">
          <p className="font-semibold mb-2">⚠️ Important: Use @email.com domain</p>
          <div className="space-y-1">
            <p>✅ Correct: rafael.torres@<strong>email.com</strong></p>
            <p>❌ Wrong: rafaeltores@<strong>gmail.com</strong></p>
            <p className="mt-2 text-yellow-700">All test accounts use @email.com and include dots in last names (e.g., carlo.santos, maria.santos)</p>
          </div>
        </div>

        <div className="mt-3 p-3 bg-gray-50 rounded-lg text-xs text-gray-700">
          <p className="font-semibold mb-2">📋 Sample Test Accounts:</p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            <p>• carlo.santos@email.com</p>
            <p>• maria.santos@email.com</p>
            <p>• jose.reyes@email.com</p>
            <p>• rafael.torres@email.com</p>
            <p>• roberto.garcia@email.com</p>
            <p>• miguel.ramos@email.com</p>
            <p className="text-xs text-gray-500 mt-2 italic">All passwords: password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}