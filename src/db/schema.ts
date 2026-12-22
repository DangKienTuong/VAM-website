import {
  mysqlTable,
  varchar,
  text,
  int,
  boolean,
  timestamp,
  json,
  uniqueIndex,
  index,
  bigint,
} from 'drizzle-orm/mysql-core';

// ============================================================
// 1. CMS / CONTENT V2 TABLES
// ============================================================

export const services = mysqlTable('services', {
  id: varchar('id', { length: 36 }).primaryKey(),
  code: varchar('code', { length: 16 }).notNull(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 200 }).notNull(),
  line: text('line').notNull(),
  audience: text('audience').notNull(),
  need: text('need').notNull(),
  scopeJson: json('scope_json').$type<Array<{ title: string; text: string }>>().notNull(),
  deliver: text('deliver').notNull(),
  method: text('method').notNull(),
  metrics: text('metrics').notNull(),
  cta: text('cta').notNull(),
  leafletUrl: varchar('leaflet_url', { length: 255 }).notNull(),
  status: varchar('status', { length: 32 }).notNull().default('published'),
  revision: int('revision').notNull().default(1),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const programs = mysqlTable('programs', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  serviceId: varchar('service_id', { length: 36 }).notNull(),
  serviceSlug: varchar('service_slug', { length: 120 }).notNull(),
  tag: varchar('tag', { length: 120 }).notNull(),
  title: varchar('title', { length: 200 }).notNull(),
  summary: text('summary').notNull(),
  audience: text('audience').notNull(),
  modulesJson: json('modules_json').$type<string[]>().notNull(),
  output: text('output').notNull(),
  imageUrl: varchar('image_url', { length: 255 }).notNull(),
  status: varchar('status', { length: 32 }).notNull().default('published'),
  revision: int('revision').notNull().default(1),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const activities = mysqlTable('activities', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 200 }).notNull(),
  category: varchar('category', { length: 120 }).notNull(),
  imageUrl: varchar('image_url', { length: 255 }).notNull(),
  context: text('context').notNull(),
  work: text('work').notNull(),
  evidence: text('evidence').notNull(),
  serviceSlug: varchar('service_slug', { length: 120 }).notNull(),
  approvedBy: varchar('approved_by', { length: 120 }),
  status: varchar('status', { length: 32 }).notNull().default('published'),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const posts = mysqlTable('posts', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 160 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  label: varchar('label', { length: 120 }).notNull(),
  intro: text('intro').notNull(),
  sectionsJson: json('sections_json').$type<Array<[string, string]>>().notNull(),
  authorName: varchar('author_name', { length: 120 }).notNull().default('VAM Editorial'),
  imageUrl: varchar('image_url', { length: 255 }).notNull().default('/images/marketing.jpg'),
  status: varchar('status', { length: 32 }).notNull().default('published'),
  publishedAt: timestamp('published_at'),
  revision: int('revision').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const teamMembers = mysqlTable('team_members', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  fullName: varchar('full_name', { length: 150 }).notNull(),
  initials: varchar('initials', { length: 10 }).notNull(),
  roleTitle: varchar('role_title', { length: 200 }).notNull(),
  bio: text('bio').notNull(),
  scopeNote: text('scope_note'),
  relatedServiceSlug: varchar('related_service_slug', { length: 120 }),
  portraitUrl: varchar('portrait_url', { length: 255 }),
  isBod: boolean('is_bod').notNull().default(true),
  status: varchar('status', { length: 32 }).notNull().default('published'),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const documents = mysqlTable('documents', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 200 }).notNull(),
  groupName: varchar('group_name', { length: 80 }).notNull(),
  description: text('description').notNull(),
  fileUrl: varchar('file_url', { length: 255 }).notNull(),
  version: varchar('version', { length: 32 }).notNull().default('v2.1'),
  status: varchar('status', { length: 32 }).notNull().default('published'),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const assets = mysqlTable('assets', {
  id: varchar('id', { length: 36 }).primaryKey(),
  ownerUserId: varchar('owner_user_id', { length: 36 }),
  filename: varchar('filename', { length: 255 }).notNull(),
  storageKey: varchar('storage_key', { length: 255 }).notNull(),
  contentType: varchar('content_type', { length: 120 }).notNull(),
  sizeBytes: int('size_bytes').notNull().default(0),
  visibility: varchar('visibility', { length: 24 }).notNull().default('private'),
  scanStatus: varchar('scan_status', { length: 24 }).notNull().default('pending'),
  purpose: varchar('purpose', { length: 64 }).notNull().default('general'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const podcastSeries = mysqlTable('podcast_series', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description').notNull(),
  status: varchar('status', { length: 32 }).notNull().default('published'),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const podcastEpisodes = mysqlTable('podcast_episodes', {
  id: varchar('id', { length: 36 }).primaryKey(),
  seriesId: varchar('series_id', { length: 36 }).notNull(),
  slug: varchar('slug', { length: 160 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  topicLabel: varchar('topic_label', { length: 120 }).notNull(),
  summary: text('summary').notNull(),
  guestName: varchar('guest_name', { length: 150 }),
  hostName: varchar('host_name', { length: 150 }),
  durationSeconds: int('duration_seconds').notNull().default(0),
  mediaStatus: varchar('media_status', { length: 32 }).notNull().default('pending'), // pending|processing|ready|failed
  mediaUrl: varchar('media_url', { length: 500 }),
  embedUrl: varchar('embed_url', { length: 500 }),
  chaptersJson: json('chapters_json').$type<Array<{ time: string; seconds: number; title: string }>>().notNull(),
  transcript: text('transcript'),
  questionsJson: json('questions_json').$type<string[]>().notNull(),
  relatedBlogSlug: varchar('related_blog_slug', { length: 160 }),
  status: varchar('status', { length: 32 }).notNull().default('draft'), // draft|scheduled|published|archived
  publishAt: timestamp('publish_at'),
  reviewedBy: varchar('reviewed_by', { length: 36 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const policyVersions = mysqlTable('policy_versions', {
  id: varchar('id', { length: 36 }).primaryKey(),
  versionCode: varchar('version_code', { length: 64 }).notNull().unique(),
  title: varchar('title', { length: 200 }).notNull(),
  summary: text('summary').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  effectiveAt: timestamp('effective_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const knowledgeSources = mysqlTable('knowledge_sources', {
  id: varchar('id', { length: 36 }).primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  category: varchar('category', { length: 80 }).notNull(),
  publicUrl: varchar('public_url', { length: 255 }).notNull(),
  content: text('content').notNull(),
  keywords: text('keywords').notNull(),
  status: varchar('status', { length: 32 }).notNull().default('draft'), // draft|published|archived
  approvedBy: varchar('approved_by', { length: 36 }),
  version: int('version').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

// ============================================================
// 2. IDENTITY, RBAC & APPLICATIONS
// ============================================================

export const users = mysqlTable('users', {
  id: varchar('id', { length: 36 }).primaryKey(),
  email: varchar('email', { length: 191 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  fullName: varchar('full_name', { length: 150 }).notNull(),
  phone: varchar('phone', { length: 40 }),
  organization: varchar('organization', { length: 200 }),
  emailVerified: boolean('email_verified').notNull().default(false),
  status: varchar('status', { length: 24 }).notNull().default('active'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const userRoles = mysqlTable(
  'user_roles',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    role: varchar('role', { length: 40 }).notNull(), // member|consultant|instructor|expert|operations|content_editor|publisher|reviewer|partner_admin|admin
    grantedBy: varchar('granted_by', { length: 36 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [uniqueIndex('user_roles_user_role_uq').on(t.userId, t.role)]
);

export const sessions = mysqlTable(
  'sessions',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    tokenHash: varchar('token_hash', { length: 64 }).notNull().unique(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)]
);

export const passwordResets = mysqlTable('password_resets', {
  id: varchar('id', { length: 36 }).primaryKey(),
  userId: varchar('user_id', { length: 36 }).notNull(),
  tokenHash: varchar('token_hash', { length: 64 }).notNull().unique(),
  usedAt: timestamp('used_at'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const applications = mysqlTable(
  'applications',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    type: varchar('type', { length: 32 }).notNull(), // instructor|expert
    expertise: varchar('expertise', { length: 255 }).notNull(),
    experience: text('experience').notNull(),
    portfolioUrl: varchar('portfolio_url', { length: 500 }),
    assetIdsJson: json('asset_ids_json').$type<string[]>().notNull(),
    status: varchar('status', { length: 32 }).notNull().default('draft'), // draft|submitted|reviewing|needs_changes|approved|rejected
    reviewReason: text('review_reason'),
    reviewedBy: varchar('reviewed_by', { length: 36 }),
    reviewedAt: timestamp('reviewed_at'),
    submittedAt: timestamp('submitted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index('applications_user_idx').on(t.userId)]
);

export const applicationFiles = mysqlTable('application_files', {
  id: varchar('id', { length: 36 }).primaryKey(),
  applicationId: varchar('application_id', { length: 36 }).notNull(),
  assetId: varchar('asset_id', { length: 36 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================================
// 3. ADVISORY, AI CHAT, LEADS & ROUND-ROBIN ROUTING
// ============================================================

export const conversations = mysqlTable(
  'conversations',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    ownerUserId: varchar('owner_user_id', { length: 36 }),
    ownerGuestSessionHash: varchar('owner_guest_session_hash', { length: 64 }),
    sourcePage: varchar('source_page', { length: 255 }).notNull().default('/'),
    locale: varchar('locale', { length: 12 }).notNull().default('vi'),
    status: varchar('status', { length: 24 }).notNull().default('active'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    index('conversations_user_idx').on(t.ownerUserId),
    index('conversations_guest_idx').on(t.ownerGuestSessionHash),
  ]
);

export const messages = mysqlTable(
  'messages',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    conversationId: varchar('conversation_id', { length: 36 }).notNull(),
    role: varchar('role', { length: 20 }).notNull(), // user|assistant|system
    content: text('content').notNull(),
    sourcesJson: json('sources_json').$type<Array<{ source_id: string; title: string; url: string }>>().notNull(),
    handoffSuggested: boolean('handoff_suggested').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('messages_conv_idx').on(t.conversationId)]
);

export const consents = mysqlTable('consents', {
  id: varchar('id', { length: 36 }).primaryKey(),
  subjectType: varchar('subject_type', { length: 24 }).notNull(), // user|guest
  subjectHash: varchar('subject_hash', { length: 64 }).notNull(),
  noticeVersion: varchar('notice_version', { length: 64 }).notNull(),
  purposesJson: json('purposes_json').$type<string[]>().notNull(),
  acceptedAt: timestamp('accepted_at').defaultNow().notNull(),
});

export const leads = mysqlTable(
  'leads',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    conversationId: varchar('conversation_id', { length: 36 }),
    ownerUserId: varchar('owner_user_id', { length: 36 }),
    ownerGuestSessionHash: varchar('owner_guest_session_hash', { length: 64 }),
    name: varchar('name', { length: 150 }).notNull(),
    email: varchar('email', { length: 191 }),
    phone: varchar('phone', { length: 40 }),
    organization: varchar('organization', { length: 200 }),
    audience: varchar('audience', { length: 80 }).notNull().default('Doanh nghiệp'),
    serviceCode: varchar('service_code', { length: 100 }).notNull(),
    goal: text('goal').notNull(),
    summary: text('summary'),
    timeline: varchar('timeline', { length: 100 }).notNull().default('Đang tìm hiểu'),
    status: varchar('status', { length: 32 }).notNull().default('queued'), // queued|assigned|contacted|qualified|won|lost
    handoffState: varchar('handoff_state', { length: 32 }).notNull().default('waiting'), // waiting|offered|accepted
    sourceContextJson: json('source_context_json').$type<Record<string, unknown>>().notNull(),
    briefItemsJson: json('brief_items_json')
      .$type<Array<{ type: string; id: string; slug: string; title: string; version: number }>>()
      .notNull(),
    consentId: varchar('consent_id', { length: 36 }).notNull(),
    referralCode: varchar('referral_code', { length: 100 }),
    clickId: varchar('click_id', { length: 64 }),
    utmCampaign: varchar('utm_campaign', { length: 150 }),
    outcomeReason: text('outcome_reason'),
    nextContactAt: timestamp('next_contact_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    index('leads_status_idx').on(t.status),
    index('leads_owner_user_idx').on(t.ownerUserId),
    index('leads_owner_guest_idx').on(t.ownerGuestSessionHash),
  ]
);

export const leadInteractions = mysqlTable(
  'lead_interactions',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    leadId: varchar('lead_id', { length: 36 }).notNull(),
    actorUserId: varchar('actor_user_id', { length: 36 }),
    action: varchar('action', { length: 64 }).notNull(),
    note: text('note'),
    metadataJson: json('metadata_json').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('lead_interactions_lead_idx').on(t.leadId)]
);

export const idempotencyRecords = mysqlTable(
  'idempotency_records',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    actorScope: varchar('actor_scope', { length: 120 }).notNull(),
    operation: varchar('operation', { length: 120 }).notNull(),
    idempotencyKey: varchar('idempotency_key', { length: 128 }).notNull(),
    requestHash: varchar('request_hash', { length: 64 }).notNull(),
    statusCode: int('status_code').notNull(),
    responseJson: json('response_json').$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('idempotency_actor_op_key_uq').on(t.actorScope, t.operation, t.idempotencyKey),
  ]
);

export const consultantPools = mysqlTable('consultant_pools', {
  id: varchar('id', { length: 36 }).primaryKey(),
  code: varchar('code', { length: 64 }).notNull().unique(),
  name: varchar('name', { length: 150 }).notNull(),
  description: text('description'),
  slaMinutes: int('sla_minutes').notNull().default(30),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const consultantProfiles = mysqlTable('consultant_profiles', {
  userId: varchar('user_id', { length: 36 }).primaryKey(),
  displayName: varchar('display_name', { length: 150 }).notNull(),
  maxCapacity: int('max_capacity').notNull().default(5),
  activeLoad: int('active_load').notNull().default(0),
  isAvailable: boolean('is_available').notNull().default(true),
  lastAssignedAt: timestamp('last_assigned_at'),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const consultantPoolMemberships = mysqlTable(
  'consultant_pool_memberships',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    poolId: varchar('pool_id', { length: 36 }).notNull(),
    consultantUserId: varchar('consultant_user_id', { length: 36 }).notNull(),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [uniqueIndex('pool_member_uq').on(t.poolId, t.consultantUserId)]
);

export const assignments = mysqlTable(
  'assignments',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    leadId: varchar('lead_id', { length: 36 }).notNull(),
    consultantUserId: varchar('consultant_user_id', { length: 36 }).notNull(),
    poolId: varchar('pool_id', { length: 36 }),
    status: varchar('status', { length: 24 }).notNull().default('offered'), // offered|accepted|declined|expired|revoked|completed
    // Enforces at most ONE active (offered/accepted) assignment per lead in MySQL:
    // set to leadId while active, NULL when terminal (declined/expired/revoked/completed).
    activeLeadGuard: varchar('active_lead_guard', { length: 36 }),
    reason: text('reason'),
    offeredAt: timestamp('offered_at').defaultNow().notNull(),
    expiresAt: timestamp('expires_at'),
    respondedAt: timestamp('responded_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('assignments_active_lead_uq').on(t.activeLeadGuard),
    index('assignments_lead_idx').on(t.leadId),
    index('assignments_consultant_idx').on(t.consultantUserId),
  ]
);

export const outbox = mysqlTable(
  'outbox',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    eventType: varchar('event_type', { length: 100 }).notNull(),
    payloadJson: json('payload_json').$type<Record<string, unknown>>().notNull(),
    status: varchar('status', { length: 24 }).notNull().default('pending'), // pending|processed|failed
    attempts: int('attempts').notNull().default(0),
    nextRetryAt: timestamp('next_retry_at'),
    lastError: text('last_error'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index('outbox_status_idx').on(t.status)]
);

export const auditLogs = mysqlTable(
  'audit_logs',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    actorUserId: varchar('actor_user_id', { length: 36 }),
    actorRole: varchar('actor_role', { length: 64 }),
    action: varchar('action', { length: 100 }).notNull(),
    entityType: varchar('entity_type', { length: 64 }).notNull(),
    entityId: varchar('entity_id', { length: 64 }),
    reason: text('reason'),
    metadataJson: json('metadata_json').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('audit_created_idx').on(t.createdAt)]
);

// ============================================================
// 4. PARTNERS & AFFILIATE TRACKING
// ============================================================

export const partners = mysqlTable('partners', {
  id: varchar('id', { length: 36 }).primaryKey(),
  code: varchar('code', { length: 64 }).notNull().unique(),
  name: varchar('name', { length: 180 }).notNull(),
  webhookSecret: varchar('webhook_secret', { length: 128 }).notNull(),
  attributionWindowDays: int('attribution_window_days').notNull().default(30),
  status: varchar('status', { length: 24 }).notNull().default('active'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const partnerLinks = mysqlTable('partner_links', {
  id: varchar('id', { length: 36 }).primaryKey(),
  partnerId: varchar('partner_id', { length: 36 }).notNull(),
  code: varchar('code', { length: 80 }).notNull().unique(),
  label: varchar('label', { length: 200 }).notNull(),
  targetUrl: varchar('target_url', { length: 500 }).notNull(),
  allowedParamsJson: json('allowed_params_json').$type<string[]>().notNull(),
  status: varchar('status', { length: 24 }).notNull().default('approved'), // approved|paused|revoked
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const partnerClicks = mysqlTable(
  'partner_clicks',
  {
    clickId: varchar('click_id', { length: 36 }).primaryKey(),
    linkId: varchar('link_id', { length: 36 }).notNull(),
    partnerId: varchar('partner_id', { length: 36 }).notNull(),
    referrerHash: varchar('referrer_hash', { length: 64 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('clicks_partner_idx').on(t.partnerId)]
);

export const partnerConversions = mysqlTable(
  'partner_conversions',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    partnerId: varchar('partner_id', { length: 36 }).notNull(),
    externalTransactionId: varchar('external_transaction_id', { length: 150 }).notNull(),
    clickId: varchar('click_id', { length: 36 }),
    amountMinor: bigint('amount_minor', { mode: 'number' }).notNull().default(0),
    currency: varchar('currency', { length: 10 }).notNull().default('VND'),
    status: varchar('status', { length: 24 }).notNull().default('pending'), // pending|verified|approved|rejected|reversed
    source: varchar('source', { length: 24 }).notNull().default('webhook'), // webhook|csv_import
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    uniqueIndex('partner_conv_ext_tx_uq').on(t.partnerId, t.externalTransactionId),
  ]
);

export const conversionAdjustments = mysqlTable(
  'conversion_adjustments',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    conversionId: varchar('conversion_id', { length: 36 }).notNull(),
    eventId: varchar('event_id', { length: 120 }),
    previousStatus: varchar('previous_status', { length: 24 }),
    newStatus: varchar('new_status', { length: 24 }).notNull(),
    amountMinor: bigint('amount_minor', { mode: 'number' }).notNull().default(0),
    note: text('note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('conv_adj_conv_idx').on(t.conversionId)]
);

// ============================================================
// 5. LEARNING / LMS (M2)
// ============================================================

export const courses = mysqlTable('courses', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 200 }).notNull(),
  tag: varchar('tag', { length: 100 }).notNull(),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  instructorUserId: varchar('instructor_user_id', { length: 36 }),
  instructorName: varchar('instructor_name', { length: 150 }),
  durationLabel: varchar('duration_label', { length: 80 }).notNull().default('6 buổi · 12 giờ'),
  status: varchar('status', { length: 32 }).notNull().default('published'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const lessons = mysqlTable(
  'lessons',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    courseId: varchar('course_id', { length: 36 }).notNull(),
    slug: varchar('slug', { length: 120 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    summary: text('summary').notNull(),
    content: text('content').notNull(),
    durationMinutes: int('duration_minutes').notNull().default(30),
    mediaUrl: varchar('media_url', { length: 500 }),
    sortOrder: int('sort_order').notNull().default(1),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [uniqueIndex('lessons_course_slug_uq').on(t.courseId, t.slug)]
);

export const enrollments = mysqlTable(
  'enrollments',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    courseId: varchar('course_id', { length: 36 }).notNull(),
    status: varchar('status', { length: 32 }).notNull().default('requested'), // requested|verified|cancelled
    note: text('note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [uniqueIndex('enrollments_user_course_uq').on(t.userId, t.courseId)]
);

export const entitlements = mysqlTable(
  'entitlements',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    courseId: varchar('course_id', { length: 36 }).notNull(),
    status: varchar('status', { length: 24 }).notNull().default('active'), // active|revoked|expired
    validFrom: timestamp('valid_from').defaultNow().notNull(),
    validTo: timestamp('valid_to'),
    source: varchar('source', { length: 64 }).notNull().default('manual_grant'),
    approvedBy: varchar('approved_by', { length: 36 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('entitlements_user_course_idx').on(t.userId, t.courseId)]
);

export const lessonProgress = mysqlTable(
  'lesson_progress',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    lessonId: varchar('lesson_id', { length: 36 }).notNull(),
    completed: boolean('completed').notNull().default(false),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [uniqueIndex('progress_user_lesson_uq').on(t.userId, t.lessonId)]
);

// ============================================================
// 6. EXPERT MARKETPLACE (M3)
// ============================================================

export const expertProfiles = mysqlTable('expert_profiles', {
  id: varchar('id', { length: 36 }).primaryKey(),
  userId: varchar('user_id', { length: 36 }).notNull().unique(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  displayName: varchar('display_name', { length: 150 }).notNull(),
  headline: varchar('headline', { length: 255 }).notNull(),
  bio: text('bio').notNull(),
  domainsJson: json('domains_json').$type<string[]>().notNull(),
  isApproved: boolean('is_approved').notNull().default(false),
  status: varchar('status', { length: 24 }).notNull().default('active'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const expertServices = mysqlTable('expert_services', {
  id: varchar('id', { length: 36 }).primaryKey(),
  expertId: varchar('expert_id', { length: 36 }).notNull(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description').notNull(),
  durationMinutes: int('duration_minutes').notNull().default(60),
  feeNote: varchar('fee_note', { length: 120 }).notNull().default('Theo thỏa thuận / báo giá'),
  status: varchar('status', { length: 24 }).notNull().default('active'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const expertAvailability = mysqlTable('expert_availability', {
  id: varchar('id', { length: 36 }).primaryKey(),
  expertId: varchar('expert_id', { length: 36 }).notNull(),
  dayOfWeek: int('day_of_week').notNull(), // 1=Mon..7=Sun
  startHour: varchar('start_hour', { length: 8 }).notNull(), // HH:mm
  endHour: varchar('end_hour', { length: 8 }).notNull(), // HH:mm
  timezone: varchar('timezone', { length: 64 }).notNull().default('Asia/Ho_Chi_Minh'),
  isActive: boolean('is_active').notNull().default(true),
});

export const bookings = mysqlTable(
  'bookings',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    serviceId: varchar('service_id', { length: 36 }).notNull(),
    expertId: varchar('expert_id', { length: 36 }).notNull(),
    customerId: varchar('customer_id', { length: 36 }).notNull(),
    startsAt: timestamp('starts_at').notNull(),
    endsAt: timestamp('ends_at').notNull(),
    timezone: varchar('timezone', { length: 64 }).notNull().default('Asia/Ho_Chi_Minh'),
    status: varchar('status', { length: 24 }).notNull().default('held'), // held|confirmed|completed|cancelled|no_show|disputed|expired
    holdExpiresAt: timestamp('hold_expires_at'),
    cancelReason: text('cancel_reason'),
    paymentState: varchar('payment_state', { length: 32 }).notNull().default('not_applicable'),
    note: text('note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    index('bookings_expert_time_idx').on(t.expertId, t.startsAt, t.endsAt),
    index('bookings_customer_idx').on(t.customerId),
  ]
);
