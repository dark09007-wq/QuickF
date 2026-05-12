// Payment service - handles all payment and transaction logic

import * as kv from './kv_store.tsx';
import { validateTransaction, sanitizeObject } from './validators.tsx';
import { sendNotification, auditLog } from './middleware.tsx';
import type { Transaction, Booking } from './types.tsx';

// Create transaction
export async function createTransaction(data: Partial<Transaction>): Promise<Transaction> {
  validateTransaction(data);

  const timestamp = Date.now();
  const platformFee = 0.05; // 5% platform fee

  const transaction: Transaction = {
    ...sanitizeObject(data),
    id: timestamp,
    status: 'pending',
    currency: 'PHP',
    fee: data.amount! * platformFee,
    netAmount: data.amount! * (1 - platformFee),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as Transaction;

  await kv.set(`transaction:${timestamp}`, transaction);

  await auditLog('CREATE_TRANSACTION', data.clientEmail!, 'transaction', transaction.id, {
    amount: data.amount,
    type: data.type
  });

  console.log(`[TRANSACTION] Created ${data.type} transaction ${transaction.id} for ₱${data.amount}`);

  return transaction;
}

// Get transaction by ID
export async function getTransaction(id: number): Promise<Transaction | null> {
  const allTransactions = await kv.getByPrefix('transaction:');
  return allTransactions.find((t: Transaction) => t.id === id) || null;
}

// Update transaction status
export async function updateTransactionStatus(
  id: number,
  status: Transaction['status'],
  failureReason?: string
): Promise<Transaction> {
  const transaction = await getTransaction(id);
  if (!transaction) {
    throw new Error('Transaction not found');
  }

  transaction.status = status;
  transaction.updatedAt = new Date().toISOString();

  if (status === 'failed') {
    transaction.failureReason = failureReason;
  } else if (status === 'completed') {
    transaction.releasedAt = new Date().toISOString();
  }

  await kv.set(`transaction:${id}`, transaction);

  // ⚠️ REMOVED AUTO-SETTLEMENT CODE
  // Do NOT automatically update booking.paymentStatus when transaction status changes
  // The booking.paymentStatus should only be updated when:
  // 1. Freelancer requests payment → "awaiting_payment" (via updateBookingPayment)
  // 2. Client manually pays via PayMongo → "paid" (via settlePayment)
  // Auto-updating here causes premature settlement before client actually pays

  // Send notifications
  if (status === 'completed') {
    await sendNotification(
      transaction.freelancerEmail,
      'payment',
      'Payment Received',
      `You received ₱${transaction.netAmount?.toLocaleString()} for booking #${transaction.bookingId}`,
      `/transactions/${transaction.id}`
    );

    await sendNotification(
      transaction.clientEmail,
      'payment',
      'Payment Completed',
      `Your payment of ₱${transaction.amount.toLocaleString()} has been processed`,
      `/transactions/${transaction.id}`
    );
  } else if (status === 'failed') {
    await sendNotification(
      transaction.clientEmail,
      'payment',
      'Payment Failed',
      `Payment failed: ${failureReason}. Please try again.`,
      `/transactions/${transaction.id}`
    );
  }

  await auditLog('UPDATE_TRANSACTION_STATUS', 'system', 'transaction', transaction.id, {
    status,
    failureReason
  });

  console.log(`[TRANSACTION] Updated transaction ${id} status to ${status}`);

  return transaction;
}

// Escrow payment (hold until work is completed)
export async function escrowPayment(
  bookingId: number,
  clientEmail: string,
  amount: number,
  paymentMethod: string
): Promise<Transaction> {
  const { getBooking } = await import('./booking-service.tsx');
  const booking = await getBooking(bookingId);

  if (!booking) {
    throw new Error('Booking not found');
  }

  const transaction = await createTransaction({
    freelancerEmail: booking.freelancerEmail,
    clientEmail,
    bookingId,
    amount,
    type: 'payment',
    paymentMethod,
  });

  // Mark as processing (escrowed)
  transaction.status = 'processing';
  transaction.escrowedAt = new Date().toISOString();
  transaction.updatedAt = new Date().toISOString();

  await kv.set(`transaction:${transaction.id}`, transaction);

  // Update booking payment status
  booking.paymentStatus = 'escrowed';
  booking.updatedAt = new Date().toISOString();
  await kv.set(`booking:${bookingId}`, booking);

  await sendNotification(
    booking.freelancerEmail,
    'payment',
    'Payment Secured',
    `Payment of ₱${amount.toLocaleString()} has been secured in escrow for booking #${bookingId}`,
    `/bookings/${bookingId}`
  );

  console.log(`[ESCROW] Escrowed ₱${amount} for booking ${bookingId}`);

  return transaction;
}

// Release escrowed payment
export async function releaseEscrow(
  transactionId: number,
  releasedBy: string
): Promise<Transaction> {
  const transaction = await getTransaction(transactionId);

  if (!transaction) {
    throw new Error('Transaction not found');
  }

  if (transaction.status !== 'processing') {
    throw new Error('Transaction is not in escrow');
  }

  return await updateTransactionStatus(transactionId, 'completed');
}

// Refund payment
export async function refundPayment(
  originalTransactionId: number,
  refundAmount: number,
  reason: string
): Promise<Transaction> {
  const originalTransaction = await getTransaction(originalTransactionId);

  if (!originalTransaction) {
    throw new Error('Original transaction not found');
  }

  if (refundAmount > originalTransaction.amount) {
    throw new Error('Refund amount cannot exceed original amount');
  }

  const refundTransaction = await createTransaction({
    freelancerEmail: originalTransaction.freelancerEmail,
    clientEmail: originalTransaction.clientEmail,
    bookingId: originalTransaction.bookingId,
    amount: refundAmount,
    type: 'refund',
    paymentMethod: originalTransaction.paymentMethod,
  });

  refundTransaction.status = 'completed';
  refundTransaction.refundedAt = new Date().toISOString();
  refundTransaction.reference = `Refund for transaction #${originalTransactionId}: ${reason}`;
  refundTransaction.updatedAt = new Date().toISOString();

  await kv.set(`transaction:${refundTransaction.id}`, refundTransaction);

  // Update booking payment status
  if (originalTransaction.bookingId) {
    const { getBooking } = await import('./booking-service.tsx');
    const booking = await getBooking(originalTransaction.bookingId);

    if (booking) {
      booking.paymentStatus = refundAmount >= originalTransaction.amount ? 'refunded' : 'partial';
      booking.updatedAt = new Date().toISOString();
      await kv.set(`booking:${originalTransaction.bookingId}`, booking);
    }
  }

  await sendNotification(
    originalTransaction.clientEmail,
    'payment',
    'Refund Processed',
    `Your refund of ₱${refundAmount.toLocaleString()} has been processed`,
    `/transactions/${refundTransaction.id}`
  );

  await auditLog('REFUND_PAYMENT', 'system', 'transaction', refundTransaction.id, {
    originalTransactionId,
    amount: refundAmount,
    reason
  });

  console.log(`[REFUND] Refunded ₱${refundAmount} for transaction ${originalTransactionId}`);

  return refundTransaction;
}

// Get transactions by filters
export async function getTransactions(filters: {
  freelancerEmail?: string;
  clientEmail?: string;
  bookingId?: number;
  type?: Transaction['type'];
  status?: Transaction['status'];
  startDate?: string;
  endDate?: string;
}): Promise<Transaction[]> {
  let transactions = await kv.getByPrefix('transaction:');

  if (filters.freelancerEmail) {
    transactions = transactions.filter((t: Transaction) => t.freelancerEmail === filters.freelancerEmail);
  }

  if (filters.clientEmail) {
    transactions = transactions.filter((t: Transaction) => t.clientEmail === filters.clientEmail);
  }

  if (filters.bookingId) {
    transactions = transactions.filter((t: Transaction) => t.bookingId === filters.bookingId);
  }

  if (filters.type) {
    transactions = transactions.filter((t: Transaction) => t.type === filters.type);
  }

  if (filters.status) {
    transactions = transactions.filter((t: Transaction) => t.status === filters.status);
  }

  if (filters.startDate) {
    const startDate = new Date(filters.startDate);
    transactions = transactions.filter((t: Transaction) => new Date(t.createdAt) >= startDate);
  }

  if (filters.endDate) {
    const endDate = new Date(filters.endDate);
    transactions = transactions.filter((t: Transaction) => new Date(t.createdAt) <= endDate);
  }

  // Sort by creation date (newest first)
  transactions.sort((a: Transaction, b: Transaction) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return transactions;
}

// Get earnings summary for freelancer
export async function getEarningsSummary(freelancerEmail: string): Promise<any> {
  const transactions = await getTransactions({
    freelancerEmail,
    type: 'payment',
    status: 'completed',
  });

  const totalEarnings = transactions.reduce((sum, t) => sum + (t.netAmount || t.amount), 0);
  const totalFees = transactions.reduce((sum, t) => sum + (t.fee || 0), 0);

  // Calculate earnings by month
  const earningsByMonth: Record<string, number> = {};

  transactions.forEach(t => {
    const month = new Date(t.createdAt).toISOString().substring(0, 7); // YYYY-MM
    earningsByMonth[month] = (earningsByMonth[month] || 0) + (t.netAmount || t.amount);
  });

  // Get this month's earnings
  const currentMonth = new Date().toISOString().substring(0, 7);
  const thisMonthEarnings = earningsByMonth[currentMonth] || 0;

  // Get pending/escrowed amounts
  const pendingTransactions = await getTransactions({
    freelancerEmail,
    type: 'payment',
    status: 'processing',
  });

  const pendingAmount = pendingTransactions.reduce((sum, t) => sum + (t.netAmount || t.amount), 0);

  return {
    totalEarnings,
    totalFees,
    thisMonthEarnings,
    pendingAmount,
    transactionCount: transactions.length,
    earningsByMonth,
    recentTransactions: transactions.slice(0, 10),
  };
}

// Process milestone payment
export async function processMilestonePayment(
  bookingId: number,
  milestoneId: string,
  clientEmail: string,
  paymentMethod: string
): Promise<Transaction> {
  const { getBooking, updateMilestoneStatus } = await import('./booking-service.tsx');
  const booking = await getBooking(bookingId);

  if (!booking) {
    throw new Error('Booking not found');
  }

  const milestone = booking.milestones?.find(m => m.id === milestoneId);
  if (!milestone) {
    throw new Error('Milestone not found');
  }

  if (milestone.status === 'paid') {
    throw new Error('Milestone already paid');
  }

  // Create transaction
  const transaction = await createTransaction({
    freelancerEmail: booking.freelancerEmail,
    clientEmail,
    bookingId,
    amount: milestone.amount,
    type: 'payment',
    paymentMethod,
  });

  // Complete transaction immediately (or escrow based on business logic)
  await updateTransactionStatus(transaction.id, 'completed');

  // Update milestone status
  await updateMilestoneStatus(bookingId, milestoneId, 'paid');

  console.log(`[MILESTONE PAYMENT] Paid ₱${milestone.amount} for milestone ${milestoneId}`);

  return transaction;
}
