// Booking service - handles all booking-related business logic

import * as kv from './kv_store.tsx';
import { validateBooking, validateMilestone, validateDispute, sanitizeObject } from './validators.tsx';
import { sendNotification, auditLog } from './middleware.tsx';
import type { Booking, Milestone, Dispute } from './types.tsx';

// Create booking
export async function createBooking(data: Partial<Booking>): Promise<Booking> {
  validateBooking(data);

  const timestamp = Date.now();
  const booking: Booking = {
    ...sanitizeObject(data),
    id: timestamp,
    status: 'pending',
    paymentStatus: 'unpaid',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as Booking;

  await kv.set(`booking:${timestamp}`, booking);

  // Send notifications
  await sendNotification(
    booking.freelancerEmail,
    'booking',
    'New Booking Request',
    `${booking.contactName} has requested your services for: ${booking.service}`,
    `/bookings/${booking.id}`
  );

  await auditLog('CREATE_BOOKING', booking.contactEmail, 'booking', booking.id);

  console.log(`[BOOKING] Created booking ${booking.id} for ${booking.freelancerEmail}`);

  return booking;
}

// Get booking by ID
export async function getBooking(id: number): Promise<Booking | null> {
  const allBookings = await kv.getByPrefix('booking:');
  return allBookings.find((b: Booking) => b.id === id) || null;
}

// Update booking status
export async function updateBookingStatus(
  id: number,
  status: Booking['status'],
  userEmail: string,
  reason?: string
): Promise<Booking> {
  const booking = await getBooking(id);
  if (!booking) {
    throw new Error('Booking not found');
  }

  const previousStatus = booking.status;
  booking.status = status;
  booking.updatedAt = new Date().toISOString();

  // Track status-specific timestamps
  if (status === 'in-progress' && !booking.startedAt) {
    booking.startedAt = new Date().toISOString();
  } else if (status === 'completed' && !booking.completedAt) {
    booking.completedAt = new Date().toISOString();
  } else if (status === 'declined' && !booking.declinedDate) {
    booking.declinedDate = new Date().toISOString();
    console.log(`[BOOKING] Booking ${id} declined on ${booking.declinedDate}`);
  } else if (status === 'cancelled') {
    booking.cancelledAt = new Date().toISOString();
    booking.cancellationReason = reason;
  } else if (status === 'disputed') {
    booking.disputeReason = reason;
  }

  await kv.set(`booking:${id}`, booking);

  // Send notifications based on status change
  if (status === 'accepted') {
    await sendNotification(
      booking.contactEmail,
      'booking',
      'Booking Accepted',
      `${booking.freelancerName} has accepted your booking request!`,
      `/bookings/${booking.id}`
    );
  } else if (status === 'completed') {
    await sendNotification(
      booking.contactEmail,
      'booking',
      'Job Completed',
      `${booking.freelancerName} has marked your job as completed. Please review!`,
      `/bookings/${booking.id}`
    );

    // Update freelancer stats
    const { updateFreelancerStats } = await import('./freelancer-service.tsx');
    const earnings = parseFloat(booking.actualCost || booking.estimatedCost.replace(/[₱,]/g, ''));
    await updateFreelancerStats(booking.freelancerEmail, {
      completedJobs: 1,
      totalEarnings: earnings,
    });
  } else if (status === 'declined') {
    // Notify the client that freelancer declined
    await sendNotification(
      booking.contactEmail,
      'booking',
      'Booking Declined',
      `${booking.freelancerName} is not available for "${booking.projectTitle}". Please try booking another freelancer.`,
      `/bookings/${booking.id}`
    );
  } else if (status === 'cancelled') {
    const recipient = userEmail === booking.contactEmail ? booking.freelancerEmail : booking.contactEmail;
    await sendNotification(
      recipient,
      'booking',
      'Booking Cancelled',
      `Booking #${booking.id} has been cancelled. Reason: ${reason || 'No reason provided'}`,
      `/bookings/${booking.id}`
    );
  }

  await auditLog('UPDATE_BOOKING_STATUS', userEmail, 'booking', booking.id, {
    from: previousStatus,
    to: status,
    reason
  });

  console.log(`[BOOKING] Updated booking ${id} status: ${previousStatus} → ${status}`);

  return booking;
}

// Add milestone to booking
export async function addMilestone(
  bookingId: number,
  milestone: Omit<Milestone, 'id' | 'status'>
): Promise<Milestone> {
  validateMilestone(milestone);

  const booking = await getBooking(bookingId);
  if (!booking) {
    throw new Error('Booking not found');
  }

  const newMilestone: Milestone = {
    ...sanitizeObject(milestone),
    id: `milestone:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`,
    status: 'pending',
  };

  const milestones = booking.milestones || [];
  milestones.push(newMilestone);

  booking.milestones = milestones;
  booking.updatedAt = new Date().toISOString();

  await kv.set(`booking:${bookingId}`, booking);

  await sendNotification(
    booking.freelancerEmail,
    'booking',
    'New Milestone Added',
    `A new milestone has been added to booking #${bookingId}: ${newMilestone.title}`,
    `/bookings/${bookingId}`
  );

  console.log(`[MILESTONE] Added milestone ${newMilestone.id} to booking ${bookingId}`);

  return newMilestone;
}

// Update milestone status
export async function updateMilestoneStatus(
  bookingId: number,
  milestoneId: string,
  status: Milestone['status']
): Promise<Milestone> {
  const booking = await getBooking(bookingId);
  if (!booking) {
    throw new Error('Booking not found');
  }

  const milestone = booking.milestones?.find(m => m.id === milestoneId);
  if (!milestone) {
    throw new Error('Milestone not found');
  }

  milestone.status = status;

  if (status === 'completed') {
    milestone.completedAt = new Date().toISOString();
  } else if (status === 'paid') {
    milestone.paidAt = new Date().toISOString();
  }

  booking.updatedAt = new Date().toISOString();
  await kv.set(`booking:${bookingId}`, booking);

  // Check if all milestones are completed
  const allCompleted = booking.milestones?.every(m => m.status === 'completed' || m.status === 'paid');
  if (allCompleted && booking.status === 'in-progress') {
    await updateBookingStatus(bookingId, 'completed', 'system');
  }

  console.log(`[MILESTONE] Updated milestone ${milestoneId} status to ${status}`);

  return milestone;
}

// Create dispute
export async function createDispute(
  bookingId: number,
  raisedBy: string,
  reason: string,
  description: string,
  evidence?: string[]
): Promise<Dispute> {
  validateDispute({ bookingId, raisedBy, reason, description });

  const booking = await getBooking(bookingId);
  if (!booking) {
    throw new Error('Booking not found');
  }

  const dispute: Dispute = {
    id: `dispute:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`,
    bookingId,
    raisedBy,
    reason,
    description: sanitizeObject(description),
    status: 'open',
    evidence: evidence || [],
    createdAt: new Date().toISOString(),
  };

  await kv.set(`dispute:${dispute.id}`, dispute);

  // Update booking status to disputed
  await updateBookingStatus(bookingId, 'disputed', raisedBy, reason);

  // Notify the other party
  const otherParty = raisedBy === booking.freelancerEmail ? booking.contactEmail : booking.freelancerEmail;
  await sendNotification(
    otherParty,
    'booking',
    'Dispute Raised',
    `A dispute has been raised for booking #${bookingId}. Reason: ${reason}`,
    `/disputes/${dispute.id}`
  );

  await auditLog('CREATE_DISPUTE', raisedBy, 'dispute', dispute.id, { bookingId, reason });

  console.log(`[DISPUTE] Created dispute ${dispute.id} for booking ${bookingId}`);

  return dispute;
}

// Resolve dispute
export async function resolveDispute(
  disputeId: string,
  resolution: string,
  resolvedBy: string
): Promise<Dispute> {
  const dispute = await kv.get(`dispute:${disputeId}`);
  if (!dispute) {
    throw new Error('Dispute not found');
  }

  dispute.status = 'resolved';
  dispute.resolution = sanitizeObject(resolution);
  dispute.resolvedBy = resolvedBy;
  dispute.resolvedAt = new Date().toISOString();

  await kv.set(`dispute:${disputeId}`, dispute);

  // Notify both parties
  const booking = await getBooking(dispute.bookingId);
  if (booking) {
    await sendNotification(
      booking.freelancerEmail,
      'booking',
      'Dispute Resolved',
      `Dispute for booking #${booking.id} has been resolved: ${resolution}`,
      `/disputes/${disputeId}`
    );

    await sendNotification(
      booking.contactEmail,
      'booking',
      'Dispute Resolved',
      `Dispute for booking #${booking.id} has been resolved: ${resolution}`,
      `/disputes/${disputeId}`
    );
  }

  await auditLog('RESOLVE_DISPUTE', resolvedBy, 'dispute', disputeId, { resolution });

  console.log(`[DISPUTE] Resolved dispute ${disputeId}`);

  return dispute;
}

// Get bookings by filters
export async function getBookings(filters: {
  freelancerEmail?: string;
  clientEmail?: string;
  status?: Booking['status'];
  paymentStatus?: Booking['paymentStatus'];
  startDate?: string;
  endDate?: string;
}): Promise<Booking[]> {
  let bookings = await kv.getByPrefix('booking:');

  if (filters.freelancerEmail) {
    bookings = bookings.filter((b: Booking) => b.freelancerEmail === filters.freelancerEmail);
  }

  if (filters.clientEmail) {
    bookings = bookings.filter((b: Booking) => b.contactEmail === filters.clientEmail);
  }

  if (filters.status) {
    bookings = bookings.filter((b: Booking) => b.status === filters.status);
  }

  if (filters.paymentStatus) {
    bookings = bookings.filter((b: Booking) => b.paymentStatus === filters.paymentStatus);
  }

  if (filters.startDate) {
    const startDate = new Date(filters.startDate);
    bookings = bookings.filter((b: Booking) => new Date(b.createdAt) >= startDate);
  }

  if (filters.endDate) {
    const endDate = new Date(filters.endDate);
    bookings = bookings.filter((b: Booking) => new Date(b.createdAt) <= endDate);
  }

  // Sort by creation date (newest first)
  bookings.sort((a: Booking, b: Booking) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return bookings;
}

// Get upcoming bookings for a freelancer
export async function getUpcomingBookings(freelancerEmail: string): Promise<Booking[]> {
  const bookings = await getBookings({
    freelancerEmail,
    status: 'accepted',
  });

  const now = new Date();

  return bookings
    .filter(b => new Date(b.preferredDate) >= now)
    .sort((a, b) => new Date(a.preferredDate).getTime() - new Date(b.preferredDate).getTime());
}

// Get booking statistics
export async function getBookingStatistics(email: string, userType: 'freelancer' | 'client'): Promise<any> {
  const filter = userType === 'freelancer'
    ? { freelancerEmail: email }
    : { clientEmail: email };

  const bookings = await getBookings(filter);

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    accepted: bookings.filter(b => b.status === 'accepted').length,
    inProgress: bookings.filter(b => b.status === 'in-progress').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    disputed: bookings.filter(b => b.status === 'disputed').length,
  };

  const totalRevenue = bookings
    .filter(b => b.status === 'completed')
    .reduce((sum, b) => {
      const cost = parseFloat((b.actualCost || b.estimatedCost).replace(/[₱,]/g, ''));
      return sum + cost;
    }, 0);

  return {
    ...stats,
    totalRevenue,
    averageJobValue: stats.completed > 0 ? totalRevenue / stats.completed : 0,
  };
}
