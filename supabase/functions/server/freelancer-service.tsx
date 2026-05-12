// Freelancer service - handles all freelancer-related business logic

import * as kv from './kv_store.tsx';
import { validateFreelancerProfile, validatePortfolioItem, sanitizeObject } from './validators.tsx';
import { sendNotification, auditLog } from './middleware.tsx';
import type { FreelancerProfile, PortfolioItem, SearchFilters } from './types.tsx';

// Category mapper function - converts user-friendly names to service IDs
function mapCategoryToServiceId(categoryName: string): string {
  if (!categoryName) return "software-development";

  // Clean up the category name (fix old malformed categories)
  let normalized = categoryName.toLowerCase().trim();

  // Fix double hyphens and trailing suffixes from old data
  normalized = normalized
    .replace(/--+/g, '-')           // Replace double/multiple hyphens with single
    .replace(/-helpdesk$/, '')      // Remove -helpdesk suffix
    .replace(/-administration$/, '') // Remove -administration suffix
    .replace(/--/g, '-');           // Clean up any remaining double hyphens

  const mappings: Record<string, string> = {
    "software development": "software-development",
    "software-development": "software-development",
    "cloud services": "cloud-services",
    "cloud-services": "cloud-services",
    "cybersecurity": "cybersecurity",
    "it support & helpdesk": "it-support",
    "it support": "it-support",
    "it-support": "it-support",
    "database management": "database-management",
    "database-management": "database-management",
    "network administration": "it-support",
    "network-administration": "it-support",
    "devops": "cloud-services",
    "data analytics": "database-management",
    "data-analytics": "database-management",
  };

  // Check if direct mapping exists
  if (mappings[normalized]) {
    return mappings[normalized];
  }

  // Fuzzy matching
  if (normalized.includes("software") || normalized.includes("development")) return "software-development";
  if (normalized.includes("cloud") || normalized.includes("aws") || normalized.includes("azure")) return "cloud-services";
  if (normalized.includes("security") || normalized.includes("cyber")) return "cybersecurity";
  if (normalized.includes("support") || normalized.includes("helpdesk")) return "it-support";
  if (normalized.includes("database") || normalized.includes("sql")) return "database-management";
  if (normalized.includes("network")) return "it-support";
  if (normalized.includes("devops")) return "cloud-services";
  if (normalized.includes("data") || normalized.includes("analytics")) return "database-management";

  return "software-development";
}

// Get all freelancers with optional filters
export async function searchFreelancers(filters: SearchFilters = {}): Promise<{
  freelancers: FreelancerProfile[];
  total: number;
  page: number;
  totalPages: number;
}> {
  let freelancers = await kv.getByPrefix('freelancer:');

  // Fix old malformed categories on the fly
  freelancers = freelancers.map((f: FreelancerProfile) => {
    const correctedCategory = mapCategoryToServiceId(f.category);
    if (f.category !== correctedCategory) {
      console.log(`[FreelancerService] Fixing category for ${f.email}: ${f.category} → ${correctedCategory}`);
      f.category = correctedCategory;
    }
    return f;
  });

  // Apply filters
  if (filters.category) {
    freelancers = freelancers.filter((f: FreelancerProfile) =>
      f.category.toLowerCase() === filters.category!.toLowerCase()
    );
  }

  if (filters.skills && filters.skills.length > 0) {
    freelancers = freelancers.filter((f: FreelancerProfile) =>
      filters.skills!.some(skill =>
        f.skills.some(s => s.toLowerCase().includes(skill.toLowerCase()))
      )
    );
  }

  if (filters.location) {
    freelancers = freelancers.filter((f: FreelancerProfile) =>
      f.location.toLowerCase().includes(filters.location!.toLowerCase())
    );
  }

  if (filters.minRating) {
    freelancers = freelancers.filter((f: FreelancerProfile) =>
      f.rating >= filters.minRating!
    );
  }

  if (filters.maxHourlyRate) {
    freelancers = freelancers.filter((f: FreelancerProfile) => {
      const rate = parseInt(f.hourlyRate.replace(/[₱,]/g, ''));
      return rate <= filters.maxHourlyRate!;
    });
  }

  if (filters.availability) {
    freelancers = freelancers.filter((f: FreelancerProfile) =>
      f.availability === filters.availability
    );
  }

  if (filters.isTopRated) {
    freelancers = freelancers.filter((f: FreelancerProfile) => f.isTopRated);
  }

  if (filters.isPro) {
    freelancers = freelancers.filter((f: FreelancerProfile) => f.isPro);
  }

  if (filters.languages && filters.languages.length > 0) {
    freelancers = freelancers.filter((f: FreelancerProfile) =>
      f.languages?.some(lang =>
        filters.languages!.includes(lang)
      )
    );
  }

  // Sorting
  const sortBy = filters.sortBy || 'rating';

  if (sortBy === 'rating') {
    freelancers.sort((a: FreelancerProfile, b: FreelancerProfile) => b.rating - a.rating);
  } else if (sortBy === 'price') {
    freelancers.sort((a: FreelancerProfile, b: FreelancerProfile) => {
      const priceA = parseInt(a.hourlyRate.replace(/[₱,]/g, ''));
      const priceB = parseInt(b.hourlyRate.replace(/[₱,]/g, ''));
      return priceA - priceB;
    });
  } else if (sortBy === 'reviews') {
    freelancers.sort((a: FreelancerProfile, b: FreelancerProfile) => b.reviewCount - a.reviewCount);
  } else if (sortBy === 'recent') {
    freelancers.sort((a: FreelancerProfile, b: FreelancerProfile) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }

  // Pagination
  const page = filters.page || 1;
  const limit = filters.limit || 20;
  const total = freelancers.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    freelancers: freelancers.slice(start, end),
    total,
    page,
    totalPages,
  };
}

// Get freelancer by email
export async function getFreelancer(email: string): Promise<FreelancerProfile | null> {
  return await kv.get(`freelancer:${email}`);
}

// Create or update freelancer profile
export async function createOrUpdateFreelancer(
  email: string,
  data: Partial<FreelancerProfile>,
  userEmail?: string
): Promise<FreelancerProfile> {
  // Set email if not provided
  if (!data.email) data.email = email;

  // Set title before validation if not provided
  if (!data.title && (data.primarySkill || data.category)) {
    data.title = data.primarySkill || data.category;
  }

  // Ensure skills is an array
  if (!data.skills || !Array.isArray(data.skills)) {
    if (data.primarySkill) {
      data.skills = [data.primarySkill];
    } else if (data.category) {
      data.skills = [data.category];
    } else {
      data.skills = ['General IT'];
    }
  }

  // Ensure description has minimum length
  if (!data.description || data.description.trim().length < 50) {
    const defaultDesc = "Professional IT freelancer with extensive experience in delivering high-quality solutions. Committed to excellence and client satisfaction.";
    data.description = data.description && data.description.trim().length > 0
      ? data.description + " " + defaultDesc.substring(0, 50 - data.description.length)
      : defaultDesc;
  }

  // Format hourly rate before validation
  if (data.hourlyRate) {
    if (typeof data.hourlyRate === 'number') {
      data.hourlyRate = `₱${data.hourlyRate}`;
    } else if (typeof data.hourlyRate === 'string' && !data.hourlyRate.startsWith('₱')) {
      const numericRate = data.hourlyRate.replace(/[^0-9]/g, '');
      data.hourlyRate = numericRate ? `₱${numericRate}` : '₱500';
    }
  } else {
    data.hourlyRate = '₱500';
  }

  // Validate after setting defaults
  validateFreelancerProfile(data);

  // Sanitize
  const sanitized = sanitizeObject(data);

  // Map category to serviceCategory for frontend compatibility
  if (sanitized.primarySkill || sanitized.category || sanitized.serviceCategory) {
    const categoryInput = sanitized.primarySkill || sanitized.category || sanitized.serviceCategory;
    sanitized.serviceCategory = mapCategoryToServiceId(categoryInput);
    sanitized.category = categoryInput; // Keep original category name
  } else {
    // Fallback to default
    sanitized.serviceCategory = 'software-development';
    sanitized.category = 'Software Development';
  }

  // Generate ID if not exists
  if (!sanitized.id) {
    sanitized.id = Date.now().toString();
  }

  // Generate avatar initials if name exists
  if (!sanitized.avatar && sanitized.name) {
    const names = sanitized.name.split(' ');
    sanitized.avatar = names.map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  // Format hourlyRate if it's a number
  if (typeof sanitized.hourlyRate === 'number') {
    sanitized.hourlyRate = `₱${sanitized.hourlyRate}`;
  }

  // Get existing profile
  const existing = await kv.get(`freelancer:${email}`);

  const profile: FreelancerProfile = {
    ...existing,
    ...sanitized,
    updatedAt: new Date().toISOString(),
  };

  if (!existing) {
    profile.createdAt = new Date().toISOString();
    profile.rating = 0;
    profile.reviewCount = 0;
    profile.completedJobs = 0;
    profile.totalEarnings = 0;
    profile.successRate = 100;
    profile.isVerified = false;
    profile.verifiedIdentity = false;
    profile.availability = 'available';
    profile.responseTime = 'within 1 hour';
    // Add required fields for Service Page sync
    profile.role = 'freelancer';
    profile.status = 'active';
    profile.visible = true;
  }

  await kv.set(`freelancer:${email}`, profile);

  // Audit log
  if (userEmail) {
    await auditLog(
      existing ? 'UPDATE_PROFILE' : 'CREATE_PROFILE',
      userEmail,
      'freelancer',
      email,
      { changes: Object.keys(sanitized) }
    );
  }

  console.log(`[FREELANCER] ${existing ? 'Updated' : 'Created'} profile for ${email} with serviceCategory: ${profile.serviceCategory || 'MISSING'}`);

  return profile;
}

// Add portfolio item
export async function addPortfolioItem(
  email: string,
  item: Omit<PortfolioItem, 'id'>
): Promise<PortfolioItem> {
  validatePortfolioItem(item);

  const freelancer = await getFreelancer(email);
  if (!freelancer) {
    throw new Error('Freelancer not found');
  }

  const portfolioItem: PortfolioItem = {
    ...sanitizeObject(item),
    id: `portfolio:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`,
  };

  const portfolio = freelancer.portfolio || [];
  portfolio.push(portfolioItem);

  await kv.set(`freelancer:${email}`, {
    ...freelancer,
    portfolio,
    updatedAt: new Date().toISOString(),
  });

  await auditLog('ADD_PORTFOLIO', email, 'portfolio', portfolioItem.id);

  console.log(`[PORTFOLIO] Added item for ${email}`);

  return portfolioItem;
}

// Remove portfolio item
export async function removePortfolioItem(email: string, itemId: string): Promise<void> {
  const freelancer = await getFreelancer(email);
  if (!freelancer) {
    throw new Error('Freelancer not found');
  }

  const portfolio = (freelancer.portfolio || []).filter(item => item.id !== itemId);

  await kv.set(`freelancer:${email}`, {
    ...freelancer,
    portfolio,
    updatedAt: new Date().toISOString(),
  });

  await auditLog('REMOVE_PORTFOLIO', email, 'portfolio', itemId);

  console.log(`[PORTFOLIO] Removed item ${itemId} for ${email}`);
}

// Update freelancer availability
export async function updateAvailability(
  email: string,
  availability: 'available' | 'busy' | 'unavailable'
): Promise<void> {
  const freelancer = await getFreelancer(email);
  if (!freelancer) {
    throw new Error('Freelancer not found');
  }

  await kv.set(`freelancer:${email}`, {
    ...freelancer,
    availability,
    updatedAt: new Date().toISOString(),
  });

  console.log(`[FREELANCER] Updated availability for ${email} to ${availability}`);
}

// Update freelancer stats after job completion
export async function updateFreelancerStats(
  email: string,
  stats: {
    completedJobs?: number;
    totalEarnings?: number;
    successRate?: number;
  }
): Promise<void> {
  const freelancer = await getFreelancer(email);
  if (!freelancer) {
    throw new Error('Freelancer not found');
  }

  const completedJobs = (freelancer.completedJobs || 0) + (stats.completedJobs || 0);
  const totalEarnings = (freelancer.totalEarnings || 0) + (stats.totalEarnings || 0);

  // Calculate success rate
  let successRate = freelancer.successRate || 100;
  if (stats.successRate !== undefined) {
    successRate = stats.successRate;
  }

  // Auto-assign badges based on performance
  const isTopRated = freelancer.rating >= 4.8 && freelancer.reviewCount >= 10 && successRate >= 95;
  const isPro = completedJobs >= 50 && freelancer.rating >= 4.7;

  await kv.set(`freelancer:${email}`, {
    ...freelancer,
    completedJobs,
    totalEarnings,
    successRate,
    isTopRated,
    isPro,
    updatedAt: new Date().toISOString(),
  });

  console.log(`[FREELANCER] Updated stats for ${email}: ${completedJobs} jobs, ₱${totalEarnings} earned`);
}

// Get freelancer analytics
export async function getFreelancerAnalytics(email: string): Promise<any> {
  const freelancer = await getFreelancer(email);
  if (!freelancer) {
    throw new Error('Freelancer not found');
  }

  // Get bookings
  const allBookings = await kv.getByPrefix('booking:');
  const freelancerBookings = allBookings.filter((b: any) => b.freelancerEmail === email);

  const pendingBookings = freelancerBookings.filter((b: any) => b.status === 'pending');
  const activeBookings = freelancerBookings.filter((b: any) =>
    ['accepted', 'in-progress'].includes(b.status)
  );
  const completedBookings = freelancerBookings.filter((b: any) => b.status === 'completed');

  // Get reviews
  const allReviews = await kv.getByPrefix('review:');
  const freelancerReviews = allReviews.filter((r: any) => r.freelancerEmail === email);

  // Calculate earnings this month
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const allTransactions = await kv.getByPrefix('transaction:');
  const monthlyEarnings = allTransactions
    .filter((t: any) =>
      t.freelancerEmail === email &&
      t.status === 'completed' &&
      new Date(t.createdAt) >= thisMonth
    )
    .reduce((sum: number, t: any) => sum + (t.netAmount || t.amount), 0);

  return {
    profile: {
      rating: freelancer.rating,
      reviewCount: freelancer.reviewCount,
      completedJobs: freelancer.completedJobs || 0,
      totalEarnings: freelancer.totalEarnings || 0,
      successRate: freelancer.successRate || 100,
      isTopRated: freelancer.isTopRated || false,
      isPro: freelancer.isPro || false,
    },
    bookings: {
      pending: pendingBookings.length,
      active: activeBookings.length,
      completed: completedBookings.length,
      total: freelancerBookings.length,
    },
    earnings: {
      total: freelancer.totalEarnings || 0,
      thisMonth: monthlyEarnings,
    },
    reviews: {
      total: freelancerReviews.length,
      recent: freelancerReviews.slice(-5).reverse(),
    },
  };
}

// Get recommended freelancers (simple algorithm)
export async function getRecommendedFreelancers(
  category?: string,
  limit: number = 10
): Promise<FreelancerProfile[]> {
  let freelancers = await kv.getByPrefix('freelancer:');

  // Filter by category if provided
  if (category) {
    freelancers = freelancers.filter((f: FreelancerProfile) =>
      f.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Sort by a combination of rating, reviews, and success rate
  freelancers.sort((a: FreelancerProfile, b: FreelancerProfile) => {
    const scoreA = (a.rating * 0.4) + ((a.reviewCount / 100) * 0.3) + ((a.successRate || 100) / 100 * 0.3);
    const scoreB = (b.rating * 0.4) + ((b.reviewCount / 100) * 0.3) + ((b.successRate || 100) / 100 * 0.3);
    return scoreB - scoreA;
  });

  return freelancers.slice(0, limit);
}
