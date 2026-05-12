// Analytics service - provides insights and reporting

import * as kv from './kv_store.tsx';
import type { Analytics } from './types.tsx';

// Get platform-wide analytics
export async function getPlatformAnalytics(): Promise<Analytics> {
  const [users, freelancers, bookings, transactions, reviews] = await Promise.all([
    kv.getByPrefix('user:'),
    kv.getByPrefix('freelancer:'),
    kv.getByPrefix('booking:'),
    kv.getByPrefix('transaction:'),
    kv.getByPrefix('review:'),
  ]);

  const clients = users.filter((u: any) => u.userType === 'client');

  const activeBookings = bookings.filter((b: any) =>
    ['pending', 'accepted', 'in-progress'].includes(b.status)
  );

  const completedBookings = bookings.filter((b: any) => b.status === 'completed');

  const totalRevenue = transactions
    .filter((t: any) => t.status === 'completed' && t.type === 'payment')
    .reduce((sum: number, t: any) => sum + t.amount, 0);

  const averageRating = freelancers.reduce((sum: number, f: any) => sum + f.rating, 0) / (freelancers.length || 1);

  // Category breakdown
  const categoryCount: Record<string, number> = {};
  freelancers.forEach((f: any) => {
    categoryCount[f.category] = (categoryCount[f.category] || 0) + 1;
  });

  const topCategories = Object.entries(categoryCount)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Recent activity
  const recentActivity = [
    ...bookings.slice(-10).map((b: any) => ({
      type: 'booking',
      timestamp: b.createdAt,
      data: { id: b.id, service: b.service }
    })),
    ...reviews.slice(-10).map((r: any) => ({
      type: 'review',
      timestamp: r.createdAt,
      data: { id: r.id, rating: r.rating }
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 20);

  return {
    totalFreelancers: freelancers.length,
    totalClients: clients.length,
    totalBookings: bookings.length,
    totalRevenue,
    activeBookings: activeBookings.length,
    completedBookings: completedBookings.length,
    averageRating,
    topCategories,
    recentActivity,
  };
}

// Get revenue analytics with time series
export async function getRevenueAnalytics(startDate?: string, endDate?: string): Promise<any> {
  let transactions = await kv.getByPrefix('transaction:');

  // Filter by date range
  if (startDate) {
    const start = new Date(startDate);
    transactions = transactions.filter((t: any) => new Date(t.createdAt) >= start);
  }

  if (endDate) {
    const end = new Date(endDate);
    transactions = transactions.filter((t: any) => new Date(t.createdAt) <= end);
  }

  // Only completed payment transactions
  const completedPayments = transactions.filter((t: any) =>
    t.status === 'completed' && t.type === 'payment'
  );

  const totalRevenue = completedPayments.reduce((sum: number, t: any) => sum + t.amount, 0);
  const platformFees = completedPayments.reduce((sum: number, t: any) => sum + (t.fee || 0), 0);
  const freelancerEarnings = completedPayments.reduce((sum: number, t: any) => sum + (t.netAmount || t.amount), 0);

  // Revenue by day
  const revenueByDay: Record<string, number> = {};
  completedPayments.forEach((t: any) => {
    const day = new Date(t.createdAt).toISOString().split('T')[0];
    revenueByDay[day] = (revenueByDay[day] || 0) + t.amount;
  });

  // Revenue by month
  const revenueByMonth: Record<string, number> = {};
  completedPayments.forEach((t: any) => {
    const month = new Date(t.createdAt).toISOString().substring(0, 7);
    revenueByMonth[month] = (revenueByMonth[month] || 0) + t.amount;
  });

  return {
    totalRevenue,
    platformFees,
    freelancerEarnings,
    transactionCount: completedPayments.length,
    averageTransactionValue: completedPayments.length > 0 ? totalRevenue / completedPayments.length : 0,
    revenueByDay,
    revenueByMonth,
  };
}

// Get freelancer performance analytics
export async function getFreelancerPerformance(limit: number = 20): Promise<any[]> {
  const freelancers = await kv.getByPrefix('freelancer:');

  // Sort by multiple criteria: rating, reviews, completed jobs
  const performance = freelancers.map((f: any) => {
    const score = (f.rating * 0.4) +
                  ((f.reviewCount / 100) * 0.3) +
                  (((f.successRate || 100) / 100) * 0.3);

    return {
      email: f.email,
      name: f.name,
      category: f.category,
      rating: f.rating,
      reviewCount: f.reviewCount,
      completedJobs: f.completedJobs || 0,
      totalEarnings: f.totalEarnings || 0,
      successRate: f.successRate || 100,
      isTopRated: f.isTopRated || false,
      isPro: f.isPro || false,
      score,
    };
  });

  performance.sort((a, b) => b.score - a.score);

  return performance.slice(0, limit);
}

// Get category analytics
export async function getCategoryAnalytics(): Promise<any[]> {
  const [freelancers, bookings, reviews] = await Promise.all([
    kv.getByPrefix('freelancer:'),
    kv.getByPrefix('booking:'),
    kv.getByPrefix('review:'),
  ]);

  const categoryData: Record<string, any> = {};

  // Initialize with freelancer data
  freelancers.forEach((f: any) => {
    if (!categoryData[f.category]) {
      categoryData[f.category] = {
        category: f.category,
        freelancerCount: 0,
        totalBookings: 0,
        completedBookings: 0,
        averageRating: 0,
        totalRatings: 0,
        totalReviews: 0,
      };
    }

    categoryData[f.category].freelancerCount++;
    categoryData[f.category].totalRatings += f.rating;
    categoryData[f.category].totalReviews += f.reviewCount;
  });

  // Add booking data
  bookings.forEach((b: any) => {
    const freelancer = freelancers.find((f: any) => f.email === b.freelancerEmail);
    if (freelancer && categoryData[freelancer.category]) {
      categoryData[freelancer.category].totalBookings++;
      if (b.status === 'completed') {
        categoryData[freelancer.category].completedBookings++;
      }
    }
  });

  // Calculate averages
  const result = Object.values(categoryData).map((cat: any) => ({
    ...cat,
    averageRating: cat.freelancerCount > 0 ? cat.totalRatings / cat.freelancerCount : 0,
    averageReviews: cat.freelancerCount > 0 ? cat.totalReviews / cat.freelancerCount : 0,
    conversionRate: cat.totalBookings > 0 ? (cat.completedBookings / cat.totalBookings) * 100 : 0,
  }));

  result.sort((a, b) => b.totalBookings - a.totalBookings);

  return result;
}

// Get user activity analytics
export async function getUserActivityAnalytics(days: number = 30): Promise<any> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const [bookings, reviews, messages] = await Promise.all([
    kv.getByPrefix('booking:'),
    kv.getByPrefix('review:'),
    kv.getByPrefix('message:'),
  ]);

  // Activity by day
  const activityByDay: Record<string, { bookings: number; reviews: number; messages: number }> = {};

  bookings
    .filter((b: any) => new Date(b.createdAt) >= cutoffDate)
    .forEach((b: any) => {
      const day = new Date(b.createdAt).toISOString().split('T')[0];
      if (!activityByDay[day]) activityByDay[day] = { bookings: 0, reviews: 0, messages: 0 };
      activityByDay[day].bookings++;
    });

  reviews
    .filter((r: any) => new Date(r.createdAt) >= cutoffDate)
    .forEach((r: any) => {
      const day = new Date(r.createdAt).toISOString().split('T')[0];
      if (!activityByDay[day]) activityByDay[day] = { bookings: 0, reviews: 0, messages: 0 };
      activityByDay[day].reviews++;
    });

  messages
    .filter((m: any) => new Date(m.timestamp) >= cutoffDate)
    .forEach((m: any) => {
      const day = new Date(m.timestamp).toISOString().split('T')[0];
      if (!activityByDay[day]) activityByDay[day] = { bookings: 0, reviews: 0, messages: 0 };
      activityByDay[day].messages++;
    });

  return {
    days,
    activityByDay,
  };
}

// Get conversion funnel analytics
export async function getConversionFunnel(): Promise<any> {
  const [users, freelancers, bookings, reviews] = await Promise.all([
    kv.getByPrefix('user:'),
    kv.getByPrefix('freelancer:'),
    kv.getByPrefix('booking:'),
    kv.getByPrefix('review:'),
  ]);

  const clients = users.filter((u: any) => u.userType === 'client');

  const totalBookings = bookings.length;
  const acceptedBookings = bookings.filter((b: any) => ['accepted', 'in-progress', 'completed'].includes(b.status)).length;
  const completedBookings = bookings.filter((b: any) => b.status === 'completed').length;
  const reviewedBookings = reviews.length;

  return {
    totalUsers: users.length,
    clients: clients.length,
    freelancers: freelancers.length,
    bookingsCreated: totalBookings,
    bookingsAccepted: acceptedBookings,
    bookingsCompleted: completedBookings,
    bookingsReviewed: reviewedBookings,
    // Conversion rates
    freelancerActivationRate: freelancers.length > 0 ? (freelancers.length / users.length) * 100 : 0,
    bookingAcceptanceRate: totalBookings > 0 ? (acceptedBookings / totalBookings) * 100 : 0,
    bookingCompletionRate: acceptedBookings > 0 ? (completedBookings / acceptedBookings) * 100 : 0,
    reviewRate: completedBookings > 0 ? (reviewedBookings / completedBookings) * 100 : 0,
  };
}

// Get search and discovery analytics
export async function getSearchAnalytics(): Promise<any> {
  const freelancers = await kv.getByPrefix('freelancer:');

  // Skills popularity
  const skillCount: Record<string, number> = {};
  freelancers.forEach((f: any) => {
    f.skills?.forEach((skill: string) => {
      skillCount[skill] = (skillCount[skill] || 0) + 1;
    });
  });

  const topSkills = Object.entries(skillCount)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Location distribution
  const locationCount: Record<string, number> = {};
  freelancers.forEach((f: any) => {
    locationCount[f.location] = (locationCount[f.location] || 0) + 1;
  });

  const topLocations = Object.entries(locationCount)
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Availability distribution
  const availabilityCount: Record<string, number> = {
    available: 0,
    busy: 0,
    unavailable: 0,
  };

  freelancers.forEach((f: any) => {
    const availability = f.availability || 'available';
    availabilityCount[availability] = (availabilityCount[availability] || 0) + 1;
  });

  return {
    topSkills,
    topLocations,
    availabilityDistribution: availabilityCount,
    totalFreelancers: freelancers.length,
  };
}

// Get retention analytics
export async function getRetentionAnalytics(): Promise<any> {
  const [users, bookings] = await Promise.all([
    kv.getByPrefix('user:'),
    kv.getByPrefix('booking:'),
  ]);

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  const activeUsers30d = users.filter((u: any) => {
    const lastActive = u.lastActive ? new Date(u.lastActive) : new Date(u.createdAt);
    return lastActive >= thirtyDaysAgo;
  });

  const activeUsers90d = users.filter((u: any) => {
    const lastActive = u.lastActive ? new Date(u.lastActive) : new Date(u.createdAt);
    return lastActive >= ninetyDaysAgo;
  });

  // Repeat clients (those with multiple bookings)
  const clientBookingCount: Record<string, number> = {};
  bookings.forEach((b: any) => {
    clientBookingCount[b.contactEmail] = (clientBookingCount[b.contactEmail] || 0) + 1;
  });

  const repeatClients = Object.values(clientBookingCount).filter(count => count > 1).length;
  const totalClients = Object.keys(clientBookingCount).length;

  return {
    totalUsers: users.length,
    activeUsers30d: activeUsers30d.length,
    activeUsers90d: activeUsers90d.length,
    retentionRate30d: users.length > 0 ? (activeUsers30d.length / users.length) * 100 : 0,
    retentionRate90d: users.length > 0 ? (activeUsers90d.length / users.length) * 100 : 0,
    repeatClientRate: totalClients > 0 ? (repeatClients / totalClients) * 100 : 0,
    repeatClients,
    totalClients,
  };
}
