# Pratyaksh Ayurveda V3 — Database & Supabase Schema

## 1. Overview

Pratyaksh Ayurveda V3 is architected with dual-layer database compatibility:
1. **Local Embedded SQLite (`server/db.js`)**: Used for zero-dependency local development, automated CI testing, and self-contained sandbox operation.
2. **PostgreSQL / Supabase (`src/services/supabaseClient.js`)**: Used in staging and cloud production environments with Row Level Security (RLS) policies.

---

## 2. Production PostgreSQL / Supabase Schema (DDL)

```sql
-- ============================================================================
-- PRATYAKSH AYURVEDA V3 PRODUCTION SCHEMA
-- ============================================================================

-- 1. Students Table (Syncs with auth.users)
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(32),
    academic_status VARCHAR(128) DEFAULT 'BAMS Final Year',
    exam_goal VARCHAR(128) DEFAULT 'AIAPGET 2026',
    institution VARCHAR(255),
    study_language VARCHAR(64) DEFAULT 'Bilingual (Devanagari & English)',
    status VARCHAR(32) DEFAULT 'active', -- 'active' | 'suspended'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 2. Membership Plans Table
CREATE TABLE IF NOT EXISTS public.membership_plans (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    duration_months INT NOT NULL,
    duration_label VARCHAR(64) NOT NULL,
    price INT NOT NULL,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 3. Student Memberships Table
CREATE TABLE IF NOT EXISTS public.memberships (
    id VARCHAR(64) PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    plan_id VARCHAR(64) NOT NULL REFERENCES public.membership_plans(id),
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    expiry_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'active', -- 'active' | 'expired' | 'cancelled'
    auto_renew BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 4. Payment Orders Table
CREATE TABLE IF NOT EXISTS public.payment_orders (
    id VARCHAR(64) PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    plan_id VARCHAR(64) NOT NULL REFERENCES public.membership_plans(id),
    amount INT NOT NULL,
    currency VARCHAR(16) DEFAULT 'INR',
    status VARCHAR(32) NOT NULL DEFAULT 'pending', -- 'pending' | 'completed' | 'failed'
    idempotency_key VARCHAR(128) UNIQUE NOT NULL,
    payment_method VARCHAR(64),
    transaction_ref VARCHAR(128),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 5. Payment Events (Append-only Audit Log)
CREATE TABLE IF NOT EXISTS public.payment_events (
    id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(64) REFERENCES public.payment_orders(id) ON DELETE SET NULL,
    event_type VARCHAR(64) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 6. Verification OTPs Table
CREATE TABLE IF NOT EXISTS public.student_otps (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    otp_code VARCHAR(16) NOT NULL,
    purpose VARCHAR(32) NOT NULL DEFAULT 'onboarding_verification',
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Indexes for high-frequency queries
CREATE INDEX IF NOT EXISTS idx_memberships_student_status ON public.memberships (student_id, status);
CREATE INDEX IF NOT EXISTS idx_memberships_expiry ON public.memberships (expiry_date);
CREATE INDEX IF NOT EXISTS idx_orders_student ON public.payment_orders (student_id);
CREATE INDEX IF NOT EXISTS idx_otps_email_expires ON public.student_otps (email, expires_at);
```

---

## 3. Row Level Security (RLS) Policies

```sql
-- Enable RLS
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;

-- 1. Membership Plans: Publicly readable by all students
CREATE POLICY "Public plans can be read by all"
ON public.membership_plans FOR SELECT
USING (is_active = TRUE);

-- 2. Students: Can read & update their own profile only
CREATE POLICY "Students can read own profile"
ON public.students FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Students can update own non-sensitive profile"
ON public.students FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- 3. Memberships: Students can view their own membership status
CREATE POLICY "Students can read own memberships"
ON public.memberships FOR SELECT
USING (auth.uid() = student_id);

-- 4. Payment Orders: Students can view their own order history
CREATE POLICY "Students can read own orders"
ON public.payment_orders FOR SELECT
USING (auth.uid() = student_id);
```

---

## 4. Initial Seed Plan Definitions

```sql
INSERT INTO public.membership_plans (id, name, duration_months, duration_label, price, features)
VALUES 
(
    'plan_1m',
    '1 Month Intensive',
    1,
    '1 Month',
    1999,
    '["AIAPGET Rapid Revision Lectures", "High-Yield Charaka & Sushruta Notes", "Daily Mock Test Practice Series", "Doubt Support via Community Desk"]'::jsonb
),
(
    'plan_3m',
    '3 Month Focus',
    3,
    '3 Months',
    4999,
    '["Comprehensive Subject Video Lectures", "Digital Samhita Notes with Devanagari", "50+ Full-Length AIAPGET Mock Tests", "Detailed Performance Analytics & Rank Predictor"]'::jsonb
),
(
    'plan_6m',
    '6 Month Comprehensive',
    6,
    '6 Months',
    8999,
    '["Complete AIAPGET & BAMS Curriculum Vault", "High-Definition Bunny Stream Playback", "Unlimited Timed Exam & Practice Mode", "Personalized Question Bookmarking & Spaced Tasks", "Direct WhatsApp Faculty Support"]'::jsonb
),
(
    'plan_12m',
    '12 Month Master Scholar',
    12,
    '12 Months',
    14999,
    '["All-Access Learning Pass for Entire Year", "Complete Samhita In-Depth Audio/Video", "AIAPGET Full-Length National Test Series", "Exclusive Live Faculty Mentoring Sessions", "Guaranteed No-Loss Plan Rollover"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;
```

