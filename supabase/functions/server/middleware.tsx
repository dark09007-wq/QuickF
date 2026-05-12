// Middleware for authentication, authorization, and request handling

import { Context } from "npm:hono";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";

// Create Supabase client helper
export const getSupabaseClient = () => createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

// Extract and verify access token
export async function verifyAuth(c: Context): Promise<{ user: any; error?: string }> {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];

  if (!accessToken) {
    return { user: null, error: 'No authorization token provided' };
  }

  const supabase = getSupabaseClient();
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);

  if (error || !user) {
    return { user: null, error: 'Invalid or expired token' };
  }

  return { user };
}

// Middleware: Require authentication
export async function requireAuth(c: Context, next: () => Promise<void>) {
  const { user, error } = await verifyAuth(c);

  if (error || !user) {
    return c.json({ error: error || 'Unauthorized' }, 401);
  }

  // Attach user to context
  c.set('user', user);
  await next();
}

// Middleware: Require specific user type
export function requireUserType(userType: 'client' | 'freelancer' | 'admin') {
  return async (c: Context, next: () => Promise<void>) => {
    const user = c.get('user');

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const actualUserType = user.user_metadata?.userType;

    if (actualUserType !== userType) {
      return c.json({
        error: `This endpoint requires ${userType} access`,
        requiredType: userType,
        actualType: actualUserType
      }, 403);
    }

    await next();
  };
}

// Middleware: Rate limiting (simple in-memory implementation)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(maxRequests: number, windowMs: number) {
  return async (c: Context, next: () => Promise<void>) => {
    const identifier = c.req.header('Authorization') || c.req.header('X-Forwarded-For') || 'anonymous';
    const now = Date.now();

    let record = rateLimitStore.get(identifier);

    // Reset if window expired
    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + windowMs };
      rateLimitStore.set(identifier, record);
    }

    record.count++;

    if (record.count > maxRequests) {
      return c.json({
        error: 'Too many requests',
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      }, 429);
    }

    await next();
  };
}

// Middleware: Request logging
export async function requestLogger(c: Context, next: () => Promise<void>) {
  const start = Date.now();
  const method = c.req.method;
  const path = c.req.path;

  await next();

  const duration = Date.now() - start;
  const status = c.res.status;

  console.log(`[${new Date().toISOString()}] ${method} ${path} - ${status} (${duration}ms)`);
}

// Middleware: Error handler
export async function errorHandler(c: Context, next: () => Promise<void>) {
  try {
    await next();
  } catch (error) {
    console.error('[ERROR]', error);

    const message = error instanceof Error ? error.message : 'Internal server error';
    const statusCode = (error as any).statusCode || 500;

    return c.json({
      error: message,
      timestamp: new Date().toISOString(),
      path: c.req.path
    }, statusCode);
  }
}

// Middleware: CORS with credentials
export function corsWithCredentials() {
  return async (c: Context, next: () => Promise<void>) => {
    const origin = c.req.header('Origin') || '*';

    c.header('Access-Control-Allow-Origin', origin);
    c.header('Access-Control-Allow-Credentials', 'true');
    c.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    c.header('Access-Control-Expose-Headers', 'Content-Length, X-Total-Count');
    c.header('Access-Control-Max-Age', '600');

    if (c.req.method === 'OPTIONS') {
      return c.json({ ok: true }, 200);
    }

    await next();
  };
}

// Utility: Check resource ownership
export async function checkResourceOwnership(
  c: Context,
  resourceType: string,
  resourceId: string | number,
  emailField: string = 'email'
): Promise<boolean> {
  const user = c.get('user');
  if (!user) return false;

  const userEmail = user.email;
  const kv = await import('./kv_store.tsx');

  try {
    let resource;

    if (resourceType === 'booking') {
      const allBookings = await kv.getByPrefix('booking:');
      resource = allBookings.find((b: any) => b.id === Number(resourceId));
    } else if (resourceType === 'freelancer') {
      resource = await kv.get(`freelancer:${resourceId}`);
    } else if (resourceType === 'review') {
      const allReviews = await kv.getByPrefix('review:');
      resource = allReviews.find((r: any) => r.id === Number(resourceId));
    }

    if (!resource) return false;

    // Check if user owns the resource
    return resource[emailField] === userEmail ||
           resource.contactEmail === userEmail ||
           resource.clientEmail === userEmail;
  } catch (error) {
    console.error('Error checking resource ownership:', error);
    return false;
  }
}

// Middleware: Require resource ownership
export function requireOwnership(resourceType: string, idParam: string = 'id', emailField: string = 'email') {
  return async (c: Context, next: () => Promise<void>) => {
    const resourceId = c.req.param(idParam);
    const hasOwnership = await checkResourceOwnership(c, resourceType, resourceId, emailField);

    if (!hasOwnership) {
      return c.json({
        error: 'You do not have permission to access this resource'
      }, 403);
    }

    await next();
  };
}

// Utility: Pagination helper
export function paginate<T>(items: T[], page: number = 1, limit: number = 20): {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
} {
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    items: items.slice(start, end),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

// Utility: Send notification (placeholder for future implementation)
export async function sendNotification(
  userEmail: string,
  type: string,
  title: string,
  message: string,
  link?: string
) {
  const kv = await import('./kv_store.tsx');

  const notification = {
    id: `notif:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`,
    userEmail,
    type,
    title,
    message,
    link,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  await kv.set(`notification:${notification.id}`, notification);
  console.log(`[NOTIFICATION] Sent to ${userEmail}: ${title}`);

  return notification;
}

// Utility: Audit log
export async function auditLog(
  action: string,
  userEmail: string,
  resourceType: string,
  resourceId: string | number,
  details?: any
) {
  const kv = await import('./kv_store.tsx');

  const logEntry = {
    id: Date.now(),
    action,
    userEmail,
    resourceType,
    resourceId,
    details,
    timestamp: new Date().toISOString(),
    userAgent: 'server',
  };

  await kv.set(`audit:${logEntry.id}`, logEntry);
  console.log(`[AUDIT] ${action} by ${userEmail} on ${resourceType}:${resourceId}`);
}
