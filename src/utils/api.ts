import { projectId, publicAnonKey } from './supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd`;

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: any;
  requiresAuth?: boolean;
  accessToken?: string;
}

export async function apiCall<T = any>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { method = 'GET', body, requiresAuth = false, accessToken } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Use access token if provided, otherwise use public anon key
  if (requiresAuth && accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  } else {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
  }

  const config: RequestInit = {
    method,
    headers,
  };

  if (body && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
      
      // Create error message with hint if available
      let errorMessage = errorData.error || `HTTP error! status: ${response.status}`;
      if (errorData.hint) {
        errorMessage = `${errorMessage}\n\n${errorData.hint}`;
      }
      
      const error = new Error(errorMessage) as any;
      error.hint = errorData.hint;
      error.suggestions = errorData.suggestions;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error);
    throw error;
  }
}

// Auth API
export const authApi = {
  signup: (data: { email: string; password: string; name: string; userType: string }) =>
    apiCall('/auth/signup', { method: 'POST', body: data }),

  signin: (data: { email: string; password: string; userType?: string }) =>
    apiCall('/auth/signin', { method: 'POST', body: data }),

  changePassword: (newPassword: string, accessToken: string) =>
    apiCall('/auth/change-password', { 
      method: 'POST', 
      body: { newPassword },
      requiresAuth: true,
      accessToken 
    }),
};

// Freelancer API
export const freelancerApi = {
  getAll: () => apiCall('/freelancers'),

  create: (freelancer: any, accessToken?: string) =>
    apiCall('/freelancers', {
      method: 'POST',
      body: freelancer,
      requiresAuth: !!accessToken,
      accessToken
    }),

  getByEmail: (email: string) => apiCall(`/freelancers/${encodeURIComponent(email)}`),

  update: (email: string, updates: any) =>
    apiCall(`/freelancers/${encodeURIComponent(email)}`, {
      method: 'PUT',
      body: updates
    }),
};

// Booking API
export const bookingApi = {
  create: (booking: any) =>
    apiCall('/bookings', { method: 'POST', body: booking }),

  getAll: () => apiCall('/bookings'),

  getByClient: (email: string) =>
    apiCall(`/bookings/client/${encodeURIComponent(email)}`),

  getByFreelancer: (email: string) =>
    apiCall(`/bookings/freelancer/${encodeURIComponent(email)}`),

  updateStatus: (id: number, status: string, accessToken?: string) =>
    apiCall(`/bookings/${id}/status`, {
      method: 'PUT',
      body: { status },
      requiresAuth: !!accessToken,
      accessToken
    }),

  updatePayment: (id: number, updates: any, accessToken?: string) =>
    apiCall(`/bookings/${id}/payment`, {
      method: 'PUT',
      body: updates,
      requiresAuth: !!accessToken,
      accessToken
    }),
};

// Transaction API
export const transactionApi = {
  create: (transaction: any) =>
    apiCall('/transactions', { method: 'POST', body: transaction }),

  getAll: () => apiCall('/transactions'),

  getByFreelancer: (email: string) =>
    apiCall(`/transactions/freelancer/${encodeURIComponent(email)}`),
};

// Withdrawal API
export const withdrawalApi = {
  create: (withdrawal: any) =>
    apiCall('/withdrawals', { method: 'POST', body: withdrawal }),

  getAll: () => apiCall('/withdrawals'),

  getByFreelancer: (email: string) =>
    apiCall(`/withdrawals/freelancer/${encodeURIComponent(email)}`),

  updateStatus: (id: number, status: string) =>
    apiCall(`/withdrawals/${id}/status`, { method: 'PUT', body: { status } }),
};

// Chat API
export const chatApi = {
  sendMessage: (message: any) =>
    apiCall('/chat/messages', { method: 'POST', body: message }),

  getMessagesByBooking: (bookingId: number) =>
    apiCall(`/chat/messages/booking/${bookingId}`),

  sendInquiry: (message: any) =>
    apiCall('/chat/inquiry', { method: 'POST', body: message }),

  getInquiryMessages: (clientEmail: string, freelancerEmail: string) =>
    apiCall(`/chat/inquiry/${encodeURIComponent(clientEmail)}/${encodeURIComponent(freelancerEmail)}`),
};

// Review API
export const reviewApi = {
  create: (review: any) =>
    apiCall('/reviews', { method: 'POST', body: review }),

  getByFreelancer: (email: string) =>
    apiCall(`/reviews/freelancer/${encodeURIComponent(email)}`),
};