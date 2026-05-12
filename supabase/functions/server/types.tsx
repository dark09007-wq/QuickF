// TypeScript types for the freelance platform

export interface User {
  email: string;
  name: string;
  userType: 'client' | 'freelancer';
  createdAt: string;
  avatar?: string;
  phone?: string;
  location?: string;
  bio?: string;
  isVerified?: boolean;
  lastActive?: string;
}

export interface FreelancerProfile {
  id: number;
  email: string;
  name: string;
  phone: string;
  title: string;
  rating: number;
  skills: string[];
  category: string;
  location: string;
  experience: string;
  hourlyRate: string;
  description: string;
  reviewCount: number;
  avatar?: string;

  // Required sync fields for Service Page
  role?: 'freelancer';
  status?: 'active' | 'inactive' | 'suspended';
  visible?: boolean;

  // Advanced fields
  availability?: 'available' | 'busy' | 'unavailable';
  responseTime?: string; // e.g., "within 1 hour"
  languages?: string[];
  certifications?: Certification[];
  portfolio?: PortfolioItem[];
  education?: Education[];
  completedJobs?: number;
  totalEarnings?: number;
  successRate?: number;
  isTopRated?: boolean;
  isPro?: boolean;
  isVerified?: boolean;
  verifiedIdentity?: boolean;
  backgroundCheck?: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuedBy: string;
  issuedDate: string;
  expiryDate?: string;
  credentialId?: string;
  verified: boolean;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  images: string[];
  skills: string[];
  completedDate: string;
  clientName?: string;
  projectUrl?: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface Booking {
  id: number;
  freelancerEmail: string;
  freelancerName: string;
  contactEmail: string;
  contactName: string;
  contactPhone: string;
  service: string;
  description: string;
  location: string;
  preferredDate: string;
  preferredTime: string;
  estimatedCost: string;
  status: 'pending' | 'accepted' | 'in-progress' | 'completed' | 'declined' | 'cancelled' | 'disputed';

  // Advanced fields
  milestones?: Milestone[];
  attachments?: string[];
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  deadline?: string;
  actualCost?: string;
  paymentStatus?: 'unpaid' | 'partial' | 'paid' | 'refunded' | 'escrowed';
  paymentMethod?: string;
  startedAt?: string;
  completedAt?: string;
  declinedDate?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  disputeReason?: string;

  createdAt: string;
  updatedAt?: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed' | 'paid';
  completedAt?: string;
  paidAt?: string;
}

export interface Transaction {
  id: number;
  freelancerEmail: string;
  clientEmail: string;
  bookingId: number;
  amount: number;
  type: 'payment' | 'refund' | 'bonus' | 'penalty' | 'withdrawal';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  paymentMethod: string;

  // Advanced fields
  currency?: string;
  fee?: number;
  netAmount?: number;
  escrowedAt?: string;
  releasedAt?: string;
  refundedAt?: string;
  failureReason?: string;
  reference?: string;

  createdAt: string;
  updatedAt?: string;
}

export interface Message {
  id: number;
  bookingId?: number;
  senderEmail: string;
  senderName: string;
  receiverEmail: string;
  content: string;

  // Advanced fields
  attachments?: string[];
  isRead?: boolean;
  readAt?: string;
  type?: 'text' | 'image' | 'file' | 'system';
  metadata?: Record<string, any>;

  timestamp: string;
}

export interface Review {
  id: number;
  freelancerEmail: string;
  clientEmail: string;
  clientName: string;
  bookingId: number;
  rating: number;
  comment: string;

  // Advanced fields
  categories?: {
    communication?: number;
    quality?: number;
    timeline?: number;
    professionalism?: number;
  };
  response?: string; // Freelancer's response to review
  respondedAt?: string;
  isVerifiedPurchase?: boolean;
  helpful?: number; // Number of people who found this helpful

  createdAt: string;
  updatedAt?: string;
}

export interface Notification {
  id: string;
  userEmail: string;
  type: 'booking' | 'payment' | 'message' | 'review' | 'system';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface SearchFilters {
  category?: string;
  skills?: string[];
  location?: string;
  minRating?: number;
  maxHourlyRate?: number;
  availability?: string;
  isTopRated?: boolean;
  isPro?: boolean;
  languages?: string[];
  sortBy?: 'rating' | 'price' | 'reviews' | 'recent';
  page?: number;
  limit?: number;
}

export interface Analytics {
  totalFreelancers: number;
  totalClients: number;
  totalBookings: number;
  totalRevenue: number;
  activeBookings: number;
  completedBookings: number;
  averageRating: number;
  topCategories: Array<{ category: string; count: number }>;
  recentActivity: Array<{ type: string; timestamp: string; data: any }>;
}

export interface Dispute {
  id: string;
  bookingId: number;
  raisedBy: string;
  reason: string;
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  resolution?: string;
  resolvedBy?: string;
  evidence?: string[];
  createdAt: string;
  resolvedAt?: string;
}
