import { BrowserRouter, Routes } from 'react-router';
import { routes } from './routes';
import { AuthProvider } from './contexts/AuthContext';
import { FreelancerProvider } from './contexts/FreelancerContext';
import { BookingProvider } from './contexts/BookingContext';
import { TransactionProvider } from './contexts/TransactionContext';
import { ChatProvider } from './contexts/ChatContext';
import { ReviewProvider } from './contexts/ReviewContext';
import { InvoiceProvider } from './contexts/InvoiceContext';
import { DatabaseInit } from './components/DatabaseInit';
import { AuthDebugPanel } from './components/AuthDebugPanel';
import { Component, ReactNode } from 'react';

// Error Boundary to catch rendering errors
class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('App Error Boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h1>
            <p className="text-gray-700 mb-4">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 w-full"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <FreelancerProvider>
          <InvoiceProvider>
            <BookingProvider>
              <TransactionProvider>
                <ChatProvider>
                  <ReviewProvider>
                    <DatabaseInit />
                    <AuthDebugPanel />
                    <BrowserRouter>
                      <Routes>
                        {routes}
                      </Routes>
                    </BrowserRouter>
                  </ReviewProvider>
                </ChatProvider>
              </TransactionProvider>
            </BookingProvider>
          </InvoiceProvider>
        </FreelancerProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}