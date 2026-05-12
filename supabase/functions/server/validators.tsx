// Validation utilities for data integrity

export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Email validation
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Phone validation (Philippine format)
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^(\+63|0)?[89]\d{9}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ''));
}

// Rating validation
export function validateRating(rating: number): boolean {
  return rating >= 0 && rating <= 5;
}

// User registration validation
export function validateUserRegistration(data: any): void {
  if (!data.email || !validateEmail(data.email)) {
    throw new ValidationError('Valid email is required', 'email');
  }

  if (!data.password || data.password.length < 8) {
    throw new ValidationError('Password must be at least 8 characters', 'password');
  }

  if (!data.name || data.name.trim().length < 2) {
    throw new ValidationError('Name must be at least 2 characters', 'name');
  }

  if (!data.userType || !['client', 'freelancer'].includes(data.userType)) {
    throw new ValidationError('User type must be client or freelancer', 'userType');
  }
}

// Freelancer profile validation
export function validateFreelancerProfile(data: any): void {
  if (!data.email || !validateEmail(data.email)) {
    throw new ValidationError('Valid email is required', 'email');
  }

  if (!data.name || data.name.trim().length < 2) {
    throw new ValidationError('Name is required', 'name');
  }

  if (!data.title || data.title.trim().length < 5) {
    throw new ValidationError('Professional title is required', 'title');
  }

  if (!data.category) {
    throw new ValidationError('Category is required', 'category');
  }

  if (!data.description || data.description.trim().length < 50) {
    throw new ValidationError('Description must be at least 50 characters', 'description');
  }

  if (!data.skills || !Array.isArray(data.skills) || data.skills.length === 0) {
    throw new ValidationError('At least one skill is required', 'skills');
  }

  if (data.hourlyRate && !/^₱[\d,]+$/.test(data.hourlyRate)) {
    throw new ValidationError('Invalid hourly rate format', 'hourlyRate');
  }
}

// Booking validation
export function validateBooking(data: any): void {
  if (!data.freelancerEmail || !validateEmail(data.freelancerEmail)) {
    throw new ValidationError('Valid freelancer email is required', 'freelancerEmail');
  }

  if (!data.contactEmail || !validateEmail(data.contactEmail)) {
    throw new ValidationError('Valid contact email is required', 'contactEmail');
  }

  if (!data.service || data.service.trim().length < 5) {
    throw new ValidationError('Service description is required', 'service');
  }

  if (!data.description || data.description.trim().length < 10) {
    throw new ValidationError('Detailed description is required', 'description');
  }

  if (!data.location || data.location.trim().length < 5) {
    throw new ValidationError('Location is required', 'location');
  }

  if (!data.preferredDate) {
    throw new ValidationError('Preferred date is required', 'preferredDate');
  }

  // Validate date is not in the past
  const preferredDate = new Date(data.preferredDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (preferredDate < today) {
    throw new ValidationError('Preferred date cannot be in the past', 'preferredDate');
  }
}

// Review validation
export function validateReview(data: any): void {
  if (!data.freelancerEmail || !validateEmail(data.freelancerEmail)) {
    throw new ValidationError('Valid freelancer email is required', 'freelancerEmail');
  }

  if (!data.clientEmail || !validateEmail(data.clientEmail)) {
    throw new ValidationError('Valid client email is required', 'clientEmail');
  }

  if (!data.bookingId || typeof data.bookingId !== 'number') {
    throw new ValidationError('Valid booking ID is required', 'bookingId');
  }

  if (!validateRating(data.rating)) {
    throw new ValidationError('Rating must be between 0 and 5', 'rating');
  }

  if (!data.comment || data.comment.trim().length < 10) {
    throw new ValidationError('Review comment must be at least 10 characters', 'comment');
  }

  // Validate category ratings if provided
  if (data.categories) {
    const categoryKeys = ['communication', 'quality', 'timeline', 'professionalism'];
    for (const key of categoryKeys) {
      if (data.categories[key] !== undefined && !validateRating(data.categories[key])) {
        throw new ValidationError(`${key} rating must be between 0 and 5`, `categories.${key}`);
      }
    }
  }
}

// Transaction validation
export function validateTransaction(data: any): void {
  if (!data.amount || typeof data.amount !== 'number' || data.amount <= 0) {
    throw new ValidationError('Valid positive amount is required', 'amount');
  }

  if (!data.freelancerEmail || !validateEmail(data.freelancerEmail)) {
    throw new ValidationError('Valid freelancer email is required', 'freelancerEmail');
  }

  if (!data.clientEmail || !validateEmail(data.clientEmail)) {
    throw new ValidationError('Valid client email is required', 'clientEmail');
  }

  if (!data.type || !['payment', 'refund', 'bonus', 'penalty', 'withdrawal'].includes(data.type)) {
    throw new ValidationError('Valid transaction type is required', 'type');
  }
}

// Milestone validation
export function validateMilestone(data: any): void {
  if (!data.title || data.title.trim().length < 5) {
    throw new ValidationError('Milestone title is required', 'title');
  }

  if (!data.amount || typeof data.amount !== 'number' || data.amount <= 0) {
    throw new ValidationError('Valid positive amount is required', 'amount');
  }

  if (!data.dueDate) {
    throw new ValidationError('Due date is required', 'dueDate');
  }

  const dueDate = new Date(data.dueDate);
  if (isNaN(dueDate.getTime())) {
    throw new ValidationError('Invalid due date format', 'dueDate');
  }
}

// Search filters validation
export function validateSearchFilters(filters: any): void {
  if (filters.minRating !== undefined && !validateRating(filters.minRating)) {
    throw new ValidationError('Min rating must be between 0 and 5', 'minRating');
  }

  if (filters.maxHourlyRate !== undefined && (typeof filters.maxHourlyRate !== 'number' || filters.maxHourlyRate < 0)) {
    throw new ValidationError('Max hourly rate must be a positive number', 'maxHourlyRate');
  }

  if (filters.sortBy && !['rating', 'price', 'reviews', 'recent'].includes(filters.sortBy)) {
    throw new ValidationError('Invalid sort option', 'sortBy');
  }

  if (filters.page !== undefined && (typeof filters.page !== 'number' || filters.page < 1)) {
    throw new ValidationError('Page must be a positive number', 'page');
  }

  if (filters.limit !== undefined && (typeof filters.limit !== 'number' || filters.limit < 1 || filters.limit > 100)) {
    throw new ValidationError('Limit must be between 1 and 100', 'limit');
  }
}

// Dispute validation
export function validateDispute(data: any): void {
  if (!data.bookingId || typeof data.bookingId !== 'number') {
    throw new ValidationError('Valid booking ID is required', 'bookingId');
  }

  if (!data.raisedBy || !validateEmail(data.raisedBy)) {
    throw new ValidationError('Valid email is required', 'raisedBy');
  }

  if (!data.reason || data.reason.trim().length < 10) {
    throw new ValidationError('Dispute reason must be at least 10 characters', 'reason');
  }

  if (!data.description || data.description.trim().length < 20) {
    throw new ValidationError('Dispute description must be at least 20 characters', 'description');
  }
}

// Portfolio item validation
export function validatePortfolioItem(data: any): void {
  if (!data.title || data.title.trim().length < 5) {
    throw new ValidationError('Portfolio title is required', 'title');
  }

  if (!data.description || data.description.trim().length < 20) {
    throw new ValidationError('Portfolio description must be at least 20 characters', 'description');
  }

  if (!data.skills || !Array.isArray(data.skills) || data.skills.length === 0) {
    throw new ValidationError('At least one skill is required', 'skills');
  }
}

// Sanitize HTML to prevent XSS
export function sanitizeHtml(html: string): string {
  return html
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// Sanitize user input
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
}

// Validate and sanitize object
export function sanitizeObject(obj: any): any {
  if (typeof obj !== 'object' || obj === null) return obj;

  const sanitized: any = Array.isArray(obj) ? [] : {};

  for (const key in obj) {
    const value = obj[key];

    if (typeof value === 'string') {
      sanitized[key] = sanitizeInput(value);
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}
