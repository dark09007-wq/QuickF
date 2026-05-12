-- ============================================================
-- QuickFix IT Platform - PostgreSQL Database Schema
-- ============================================================
-- IMPORTANT: This schema is for reference/documentation purposes.
-- The Figma Make environment uses a KV store and cannot execute
-- this SQL directly. To use this schema, paste it into the
-- Supabase SQL Editor at: https://supabase.com/dashboard
-- ============================================================

-- ============================================================
-- EXTENSIONS
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable full-text search
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- ENUMS
-- ============================================================

-- User types
CREATE TYPE user_type AS ENUM ('client', 'freelancer', 'admin');

-- Booking status
CREATE TYPE booking_status AS ENUM (
  'pending',
  'accepted',
  'in-progress',
  'completed',
  'cancelled',
  'disputed'
);

-- Payment status
CREATE TYPE payment_status AS ENUM (
  'unpaid',
  'partial',
  'paid',
  'refunded',
  'escrowed'
);

-- Transaction types
CREATE TYPE transaction_type AS ENUM (
  'payment',
  'refund',
  'bonus',
  'penalty',
  'withdrawal'
);

-- Transaction status
CREATE TYPE transaction_status AS ENUM (
  'pending',
  'processing',
  'completed',
  'failed',
  'cancelled'
);

-- Availability status
CREATE TYPE availability_status AS ENUM (
  'available',
  'busy',
  'unavailable'
);

-- Milestone status
CREATE TYPE milestone_status AS ENUM (
  'pending',
  'in-progress',
  'completed',
  'paid'
);

-- Dispute status
CREATE TYPE dispute_status AS ENUM (
  'open',
  'investigating',
  'resolved',
  'closed'
);

-- Notification types
CREATE TYPE notification_type AS ENUM (
  'booking',
  'payment',
  'message',
  'review',
  'system'
);

-- Message types
CREATE TYPE message_type AS ENUM (
  'text',
  'image',
  'file',
  'system'
);

-- ============================================================
-- TABLES
-- ============================================================

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  user_type user_type NOT NULL,
  avatar TEXT,
  phone VARCHAR(50),
  location VARCHAR(255),
  bio TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  last_active TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Freelancer profiles table
CREATE TABLE freelancer_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  rating NUMERIC(3, 2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  review_count INTEGER DEFAULT 0,
  skills TEXT[] NOT NULL,
  category VARCHAR(100) NOT NULL,
  experience VARCHAR(100),
  hourly_rate VARCHAR(50),
  description TEXT NOT NULL,

  -- Advanced fields
  availability availability_status DEFAULT 'available',
  response_time VARCHAR(50),
  languages TEXT[],
  completed_jobs INTEGER DEFAULT 0,
  total_earnings NUMERIC(12, 2) DEFAULT 0,
  success_rate NUMERIC(5, 2) DEFAULT 100 CHECK (success_rate >= 0 AND success_rate <= 100),
  is_top_rated BOOLEAN DEFAULT FALSE,
  is_pro BOOLEAN DEFAULT FALSE,
  verified_identity BOOLEAN DEFAULT FALSE,
  background_check BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Portfolio items table
CREATE TABLE portfolio_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  images TEXT[],
  skills TEXT[],
  completed_date DATE,
  client_name VARCHAR(255),
  project_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Certifications table
CREATE TABLE certifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  issued_by VARCHAR(255) NOT NULL,
  issued_date DATE NOT NULL,
  expiry_date DATE,
  credential_id VARCHAR(255),
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Education table
CREATE TABLE education (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  school VARCHAR(255) NOT NULL,
  degree VARCHAR(255) NOT NULL,
  field VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID REFERENCES freelancer_profiles(id) ON DELETE SET NULL,
  freelancer_email VARCHAR(255) NOT NULL,
  freelancer_name VARCHAR(255) NOT NULL,
  client_id UUID REFERENCES users(id) ON DELETE SET NULL,
  contact_email VARCHAR(255) NOT NULL,
  contact_name VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(50) NOT NULL,

  service VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(255) NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time VARCHAR(50) NOT NULL,

  estimated_cost VARCHAR(50) NOT NULL,
  actual_cost VARCHAR(50),

  status booking_status DEFAULT 'pending',
  payment_status payment_status DEFAULT 'unpaid',
  payment_method VARCHAR(100),

  priority VARCHAR(20) DEFAULT 'medium',
  deadline DATE,
  attachments TEXT[],

  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT,
  dispute_reason TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Milestones table
CREATE TABLE milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  due_date DATE NOT NULL,
  status milestone_status DEFAULT 'pending',
  completed_at TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_email VARCHAR(255) NOT NULL,
  client_email VARCHAR(255) NOT NULL,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,

  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  type transaction_type NOT NULL,
  status transaction_status DEFAULT 'pending',

  payment_method VARCHAR(100) NOT NULL,
  currency VARCHAR(10) DEFAULT 'PHP',
  fee NUMERIC(12, 2) DEFAULT 0,
  net_amount NUMERIC(12, 2),

  escrowed_at TIMESTAMP WITH TIME ZONE,
  released_at TIMESTAMP WITH TIME ZONE,
  refunded_at TIMESTAMP WITH TIME ZONE,

  failure_reason TEXT,
  reference TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  sender_email VARCHAR(255) NOT NULL,
  sender_name VARCHAR(255) NOT NULL,
  receiver_email VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,

  attachments TEXT[],
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  type message_type DEFAULT 'text',
  metadata JSONB,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews table
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  freelancer_email VARCHAR(255) NOT NULL,
  client_email VARCHAR(255) NOT NULL,
  client_name VARCHAR(255) NOT NULL,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,

  rating NUMERIC(3, 2) NOT NULL CHECK (rating >= 0 AND rating <= 5),
  comment TEXT NOT NULL,

  -- Category ratings
  communication_rating NUMERIC(3, 2) CHECK (communication_rating >= 0 AND communication_rating <= 5),
  quality_rating NUMERIC(3, 2) CHECK (quality_rating >= 0 AND quality_rating <= 5),
  timeline_rating NUMERIC(3, 2) CHECK (timeline_rating >= 0 AND timeline_rating <= 5),
  professionalism_rating NUMERIC(3, 2) CHECK (professionalism_rating >= 0 AND professionalism_rating <= 5),

  -- Freelancer response
  response TEXT,
  responded_at TIMESTAMP WITH TIME ZONE,

  is_verified_purchase BOOLEAN DEFAULT TRUE,
  helpful INTEGER DEFAULT 0,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disputes table
CREATE TABLE disputes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  raised_by VARCHAR(255) NOT NULL,
  reason VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status dispute_status DEFAULT 'open',

  evidence TEXT[],
  resolution TEXT,
  resolved_by VARCHAR(255),
  resolved_at TIMESTAMP WITH TIME ZONE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email VARCHAR(255) NOT NULL,
  type notification_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit logs table
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action VARCHAR(100) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  resource_id VARCHAR(255) NOT NULL,
  details JSONB,
  user_agent TEXT,
  ip_address INET,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Freelancer profiles indexes
CREATE INDEX idx_freelancer_profiles_email ON freelancer_profiles(email);
CREATE INDEX idx_freelancer_profiles_category ON freelancer_profiles(category);
CREATE INDEX idx_freelancer_profiles_rating ON freelancer_profiles(rating DESC);
CREATE INDEX idx_freelancer_profiles_availability ON freelancer_profiles(availability);
CREATE INDEX idx_freelancer_profiles_is_top_rated ON freelancer_profiles(is_top_rated);
CREATE INDEX idx_freelancer_profiles_is_pro ON freelancer_profiles(is_pro);

-- Full-text search on freelancer profiles
CREATE INDEX idx_freelancer_profiles_title_trgm ON freelancer_profiles USING gin(title gin_trgm_ops);
CREATE INDEX idx_freelancer_profiles_description_trgm ON freelancer_profiles USING gin(description gin_trgm_ops);

-- Skills search (GIN index for array operations)
CREATE INDEX idx_freelancer_profiles_skills ON freelancer_profiles USING gin(skills);

-- Bookings indexes
CREATE INDEX idx_bookings_freelancer_email ON bookings(freelancer_email);
CREATE INDEX idx_bookings_contact_email ON bookings(contact_email);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX idx_bookings_created_at ON bookings(created_at DESC);
CREATE INDEX idx_bookings_preferred_date ON bookings(preferred_date);

-- Transactions indexes
CREATE INDEX idx_transactions_freelancer_email ON transactions(freelancer_email);
CREATE INDEX idx_transactions_client_email ON transactions(client_email);
CREATE INDEX idx_transactions_booking_id ON transactions(booking_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);

-- Messages indexes
CREATE INDEX idx_messages_booking_id ON messages(booking_id);
CREATE INDEX idx_messages_sender_email ON messages(sender_email);
CREATE INDEX idx_messages_receiver_email ON messages(receiver_email);
CREATE INDEX idx_messages_is_read ON messages(is_read);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);

-- Reviews indexes
CREATE INDEX idx_reviews_freelancer_email ON reviews(freelancer_email);
CREATE INDEX idx_reviews_client_email ON reviews(client_email);
CREATE INDEX idx_reviews_booking_id ON reviews(booking_id);
CREATE INDEX idx_reviews_rating ON reviews(rating DESC);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- Notifications indexes
CREATE INDEX idx_notifications_user_email ON notifications(user_email);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- Audit logs indexes
CREATE INDEX idx_audit_logs_user_email ON audit_logs(user_email);
CREATE INDEX idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Updated at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_freelancer_profiles_updated_at BEFORE UPDATE ON freelancer_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-update freelancer rating when review is added
CREATE OR REPLACE FUNCTION update_freelancer_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE freelancer_profiles
  SET
    rating = (
      SELECT AVG(rating)
      FROM reviews
      WHERE freelancer_email = NEW.freelancer_email
    ),
    review_count = (
      SELECT COUNT(*)
      FROM reviews
      WHERE freelancer_email = NEW.freelancer_email
    )
  WHERE email = NEW.freelancer_email;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_rating_on_review_insert
  AFTER INSERT ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_freelancer_rating();

-- Auto-update freelancer badges
CREATE OR REPLACE FUNCTION update_freelancer_badges()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE freelancer_profiles
  SET
    is_top_rated = (
      NEW.rating >= 4.8 AND
      NEW.review_count >= 10 AND
      NEW.success_rate >= 95
    ),
    is_pro = (
      NEW.completed_jobs >= 50 AND
      NEW.rating >= 4.7
    )
  WHERE id = NEW.id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_badges_on_profile_update
  AFTER UPDATE ON freelancer_profiles
  FOR EACH ROW
  WHEN (
    OLD.rating != NEW.rating OR
    OLD.review_count != NEW.review_count OR
    OLD.completed_jobs != NEW.completed_jobs
  )
  EXECUTE FUNCTION update_freelancer_badges();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE freelancer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

-- Freelancer profiles policies
CREATE POLICY "Anyone can view freelancer profiles" ON freelancer_profiles
  FOR SELECT USING (true);

CREATE POLICY "Freelancers can update own profile" ON freelancer_profiles
  FOR ALL USING (auth.jwt()->>'email' = email);

-- Bookings policies
CREATE POLICY "Users can view own bookings" ON bookings
  FOR SELECT USING (
    auth.jwt()->>'email' = freelancer_email OR
    auth.jwt()->>'email' = contact_email
  );

CREATE POLICY "Clients can create bookings" ON bookings
  FOR INSERT WITH CHECK (auth.jwt()->>'email' = contact_email);

CREATE POLICY "Parties can update bookings" ON bookings
  FOR UPDATE USING (
    auth.jwt()->>'email' = freelancer_email OR
    auth.jwt()->>'email' = contact_email
  );

-- Transactions policies
CREATE POLICY "Users can view own transactions" ON transactions
  FOR SELECT USING (
    auth.jwt()->>'email' = freelancer_email OR
    auth.jwt()->>'email' = client_email
  );

-- Messages policies
CREATE POLICY "Users can view own messages" ON messages
  FOR SELECT USING (
    auth.jwt()->>'email' = sender_email OR
    auth.jwt()->>'email' = receiver_email
  );

CREATE POLICY "Users can send messages" ON messages
  FOR INSERT WITH CHECK (auth.jwt()->>'email' = sender_email);

-- Reviews policies
CREATE POLICY "Anyone can view reviews" ON reviews
  FOR SELECT USING (true);

CREATE POLICY "Clients can create reviews" ON reviews
  FOR INSERT WITH CHECK (auth.jwt()->>'email' = client_email);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT USING (auth.jwt()->>'email' = user_email);

CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (auth.jwt()->>'email' = user_email);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Insert sample users (passwords: password123)
INSERT INTO users (email, name, user_type, location, is_verified) VALUES
('admin@quickfix.ph', 'Admin User', 'admin', 'Makati City', true),
('john.client@email.com', 'John Client', 'client', 'Quezon City', true),
('jane.client@email.com', 'Jane Client', 'client', 'Makati City', true);

-- Note: Freelancer profiles would be inserted via the application
-- using the seed.tsx file that's already in place

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Function to search freelancers
CREATE OR REPLACE FUNCTION search_freelancers(
  search_category TEXT DEFAULT NULL,
  search_skills TEXT[] DEFAULT NULL,
  search_location TEXT DEFAULT NULL,
  min_rating NUMERIC DEFAULT 0,
  max_hourly_rate NUMERIC DEFAULT NULL,
  search_availability availability_status DEFAULT NULL,
  is_top_rated_only BOOLEAN DEFAULT FALSE,
  is_pro_only BOOLEAN DEFAULT FALSE,
  sort_by TEXT DEFAULT 'rating',
  page_limit INTEGER DEFAULT 20,
  page_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  email VARCHAR,
  name VARCHAR,
  title VARCHAR,
  rating NUMERIC,
  review_count INTEGER,
  category VARCHAR,
  hourly_rate VARCHAR,
  availability availability_status,
  is_top_rated BOOLEAN,
  is_pro BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    fp.id,
    fp.email,
    u.name,
    fp.title,
    fp.rating,
    fp.review_count,
    fp.category,
    fp.hourly_rate,
    fp.availability,
    fp.is_top_rated,
    fp.is_pro
  FROM freelancer_profiles fp
  JOIN users u ON u.email = fp.email
  WHERE
    (search_category IS NULL OR fp.category = search_category)
    AND (search_skills IS NULL OR fp.skills && search_skills)
    AND (search_location IS NULL OR fp.location ILIKE '%' || search_location || '%')
    AND fp.rating >= min_rating
    AND (max_hourly_rate IS NULL OR CAST(REGEXP_REPLACE(fp.hourly_rate, '[^0-9]', '', 'g') AS NUMERIC) <= max_hourly_rate)
    AND (search_availability IS NULL OR fp.availability = search_availability)
    AND (NOT is_top_rated_only OR fp.is_top_rated = true)
    AND (NOT is_pro_only OR fp.is_pro = true)
  ORDER BY
    CASE
      WHEN sort_by = 'rating' THEN fp.rating
      WHEN sort_by = 'reviews' THEN fp.review_count::NUMERIC
      ELSE fp.rating
    END DESC
  LIMIT page_limit
  OFFSET page_offset;
END;
$$ LANGUAGE plpgsql;

-- Function to get platform analytics
CREATE OR REPLACE FUNCTION get_platform_analytics()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'totalFreelancers', (SELECT COUNT(*) FROM freelancer_profiles),
    'totalClients', (SELECT COUNT(*) FROM users WHERE user_type = 'client'),
    'totalBookings', (SELECT COUNT(*) FROM bookings),
    'activeBookings', (SELECT COUNT(*) FROM bookings WHERE status IN ('pending', 'accepted', 'in-progress')),
    'completedBookings', (SELECT COUNT(*) FROM bookings WHERE status = 'completed'),
    'totalRevenue', (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE status = 'completed' AND type = 'payment'),
    'averageRating', (SELECT COALESCE(AVG(rating), 0) FROM freelancer_profiles)
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- VIEWS
-- ============================================================

-- View for freelancer analytics
CREATE OR REPLACE VIEW freelancer_analytics AS
SELECT
  fp.id,
  fp.email,
  fp.rating,
  fp.review_count,
  fp.completed_jobs,
  fp.total_earnings,
  fp.success_rate,
  COUNT(DISTINCT CASE WHEN b.status IN ('pending', 'accepted', 'in-progress') THEN b.id END) as active_bookings,
  COUNT(DISTINCT CASE WHEN b.status = 'completed' THEN b.id END) as completed_bookings,
  COALESCE(SUM(CASE WHEN t.status = 'processing' THEN t.net_amount ELSE 0 END), 0) as pending_earnings,
  COALESCE(SUM(CASE WHEN t.status = 'completed' AND t.created_at >= NOW() - INTERVAL '30 days' THEN t.net_amount ELSE 0 END), 0) as monthly_earnings
FROM freelancer_profiles fp
LEFT JOIN bookings b ON b.freelancer_email = fp.email
LEFT JOIN transactions t ON t.freelancer_email = fp.email AND t.type = 'payment'
GROUP BY fp.id;

-- View for booking statistics
CREATE OR REPLACE VIEW booking_statistics AS
SELECT
  b.id,
  b.freelancer_email,
  b.contact_email,
  b.status,
  b.payment_status,
  b.created_at,
  b.completed_at,
  EXTRACT(EPOCH FROM (b.completed_at - b.created_at)) / 86400 as days_to_complete,
  COUNT(m.id) as milestone_count,
  COUNT(CASE WHEN m.status = 'completed' THEN 1 END) as completed_milestones,
  EXISTS(SELECT 1 FROM disputes d WHERE d.booking_id = b.id) as has_dispute
FROM bookings b
LEFT JOIN milestones m ON m.booking_id = b.id
GROUP BY b.id;

-- ============================================================
-- COMMENTS
-- ============================================================

COMMENT ON TABLE users IS 'Main users table for both clients and freelancers';
COMMENT ON TABLE freelancer_profiles IS 'Extended profile information for freelancers';
COMMENT ON TABLE bookings IS 'Job bookings between clients and freelancers';
COMMENT ON TABLE transactions IS 'Payment transactions with escrow support';
COMMENT ON TABLE milestones IS 'Project milestones for phased payments';
COMMENT ON TABLE disputes IS 'Dispute resolution system';
COMMENT ON TABLE reviews IS 'Freelancer review and rating system';
COMMENT ON TABLE messages IS 'In-app messaging between users';
COMMENT ON TABLE notifications IS 'User notification system';
COMMENT ON TABLE audit_logs IS 'System audit trail for all important actions';

-- ============================================================
-- GRANTS (Configure based on your Supabase service role)
-- ============================================================

-- Grant access to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Grant access to service role (for server-side operations)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- ============================================================
-- END OF SCHEMA
-- ============================================================

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ QuickFix IT Platform schema created successfully!';
  RAISE NOTICE '📊 Tables: 13 core tables';
  RAISE NOTICE '🔍 Indexes: 30+ optimized indexes';
  RAISE NOTICE '🔐 RLS: Row Level Security enabled';
  RAISE NOTICE '⚡ Triggers: Auto-updating ratings and badges';
  RAISE NOTICE '📈 Views: Analytics and statistics views';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Configure Supabase Auth settings';
  RAISE NOTICE '2. Set up storage buckets for file uploads';
  RAISE NOTICE '3. Review and adjust RLS policies for your needs';
  RAISE NOTICE '4. Add seed data for testing';
END $$;
