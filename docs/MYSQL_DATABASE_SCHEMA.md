# MySQL / MariaDB Database Schema Specification

**Application**: Pratyaksh Ayurved / AyurQuest  
**Target Engine**: MySQL 8.0+ / MariaDB 10.5+ (InnoDB, `utf8mb4_unicode_ci`)  
**Primary Schema File**: `database/schema.sql`  
**Indexes File**: `database/indexes.sql`

---

## 1. Schema Design Principles

1. **Foreign Key Integrity**: Relational tables enforce `ON DELETE CASCADE` or appropriate constraints.
2. **VARCHAR Primary Keys**: Set to `VARCHAR(191)` to stay safely within InnoDB index key byte limits across all MySQL/MariaDB variants while using `utf8mb4`.
3. **Unicode Precision**: Hindi and Sanskrit shlokas, commentaries, and diacritics are preserved without loss.
4. **Calendar-Accurate Subscriptions**: Student memberships track `start_date` and `expiry_date` down to the exact ISO timestamp.

---

## 2. Table Directory & Entity Relationships

### Core System & Administration
- `admin_users`: Administrative accounts with role-based access (`super_admin`, `finance_staff`, `admissions_staff`, `support_staff`).
- `admin_audit_logs`: Immutable security log of administrative actions.

### Academic Curriculum
- `categories`: Broad study branches (e.g. AIAPGET, BAMS I-III, Graduates, Practicing Vaidya).
- `courses`: Main curricular courses (e.g. Ayurdeeksha 3.0, Pragya Vitarka 2026).
- `subjects`: Samhita & clinical subjects (e.g. Charaka, Sushruta, Rasashastra, Roganidana).
- `modules`: Sub-subject divisions within courses.
- `chapters`: 2,780 curriculum chapters with description, faculty, order number, and active state.
- `lessons`: Granular pedagogical units within chapters.
- `faculty`: Academic faculty profiles, credentials, and specialties.

### Media & Knowledge Vault
- `videos`: 4,129 Bunny.net Stream CDN video records with duration, bunny_id, and secure embed links.
- `notes`: 3,432 high-yield synoptic study PDFs linked to chapters and modules.

### Question Bank & Examination Engine
- `questions`: 21,013 verified AIAPGET MCQs with options, correct answer, clinical rationale, Sanskrit reference, and subject taxonomy.
- `test_series`: Exam test series configurations.
- `test_papers`: 464 simulated mock exam papers with duration, question count, marking schemes, and cutoffs.
- `test_attempts`: Student test execution results, accuracy scores, time spent, and answer matrices.

### Students & Subscriptions
- `students`: Registered student profiles, academic goals, email verification state, onboarding status.
- `membership_plans`: Available membership tiers (1M, 3M, 6M, 12M Academic Complete).
- `membership_plan_price_history`: Price audit records when course fees change.
- `memberships`: Active student entitlements with start date, expiry date, and status.
- `student_otps`: Time-limited OTP codes for email verification and password recovery.
- `student_progress`: Granular progress tracking across syllabus lessons.
- `cart_items`: Student checkout cart items.

### Payments & Financial Ledger
- `payment_orders`: Complete transaction ledger (Razorpay order ID, payment ID, amount, status, student ref).
- `payment_events`: Webhook notifications and transaction status audit logs.
- `payment_settings`: Razorpay credentials, webhook secret, merchant display info, and gateway mode.
- `coupons`: Discount codes with validity windows, discount types, and redemption limits.
- `bank_credit_alerts`: UPI credit alerts and settlement matching records.
- `bank_email_connections` & `bank_sender_rules`: Reserved email ingestion rules for banking reconciliation.
- `transactional_notifications`: Dispatched email notifications (welcome, payment receipt, activation).

### Public Content
- `blogs`: Educational and AIAPGET preparation articles.
- `testimonials`: Verified scholar rank reviews and quotes.
- `inquiries`: Public contact submissions.

