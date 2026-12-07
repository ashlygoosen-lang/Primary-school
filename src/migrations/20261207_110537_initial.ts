import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('en');
  CREATE TYPE "public"."enum_users_roles" AS ENUM('super-admin', 'principal', 'deputy-principal', 'administrator', 'hod', 'teacher', 'parent', 'learner');
  CREATE TYPE "public"."enum_users_employment_type" AS ENUM('permanent', 'contract', 'sgb-paid', 'substitute');
  CREATE TYPE "public"."enum_users_status" AS ENUM('active', 'pending', 'suspended');
  CREATE TYPE "public"."enum__users_v_version_roles" AS ENUM('super-admin', 'principal', 'deputy-principal', 'administrator', 'hod', 'teacher', 'parent', 'learner');
  CREATE TYPE "public"."enum__users_v_version_employment_type" AS ENUM('permanent', 'contract', 'sgb-paid', 'substitute');
  CREATE TYPE "public"."enum__users_v_version_status" AS ENUM('active', 'pending', 'suspended');
  CREATE TYPE "public"."enum_grades_phase" AS ENUM('foundation', 'intermediate', 'senior-primary', 'grade-r');
  CREATE TYPE "public"."enum__grades_v_version_phase" AS ENUM('foundation', 'intermediate', 'senior-primary', 'grade-r');
  CREATE TYPE "public"."enum_classes_stream" AS ENUM('A', 'B');
  CREATE TYPE "public"."enum__classes_v_version_stream" AS ENUM('A', 'B');
  CREATE TYPE "public"."enum_staff_position" AS ENUM('principal', 'deputy-principal', 'head-of-department', 'grade-head', 'teacher', 'administrator', 'finance-officer', 'governing-body');
  CREATE TYPE "public"."enum_staff_phase" AS ENUM('foundation', 'intermediate', 'grade-7', 'management');
  CREATE TYPE "public"."enum__staff_v_version_position" AS ENUM('principal', 'deputy-principal', 'head-of-department', 'grade-head', 'teacher', 'administrator', 'finance-officer', 'governing-body');
  CREATE TYPE "public"."enum__staff_v_version_phase" AS ENUM('foundation', 'intermediate', 'grade-7', 'management');
  CREATE TYPE "public"."enum_learners_status" AS ENUM('active', 'transferred', 'withdrawn', 'graduated');
  CREATE TYPE "public"."enum__learners_v_version_status" AS ENUM('active', 'transferred', 'withdrawn', 'graduated');
  CREATE TYPE "public"."enum_admissions_status" AS ENUM('submitted', 'under-review', 'approved', 'waitlisted', 'rejected');
  CREATE TYPE "public"."enum__admissions_v_version_status" AS ENUM('submitted', 'under-review', 'approved', 'waitlisted', 'rejected');
  CREATE TYPE "public"."enum_events_category" AS ENUM('academic', 'assessment', 'parent-meeting', 'sport', 'cultural', 'holiday', 'announcement');
  CREATE TYPE "public"."enum__events_v_version_category" AS ENUM('academic', 'assessment', 'parent-meeting', 'sport', 'cultural', 'holiday', 'announcement');
  CREATE TYPE "public"."enum_news_category" AS ENUM('school-news', 'academics', 'sport', 'culture', 'achievement', 'parent-notice');
  CREATE TYPE "public"."enum_news_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__news_v_version_category" AS ENUM('school-news', 'academics', 'sport', 'culture', 'achievement', 'parent-notice');
  CREATE TYPE "public"."enum__news_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__news_v_published_locale" AS ENUM('en');
  CREATE TYPE "public"."enum_attendance_status" AS ENUM('present', 'absent', 'late', 'excused');
  CREATE TYPE "public"."enum__attendance_v_version_status" AS ENUM('present', 'absent', 'late', 'excused');
  CREATE TYPE "public"."enum_assessments_term" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__assessments_v_version_term" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_protected_documents_category" AS ENUM('learner-record', 'teacher-document', 'report', 'admission-document', 'school-notice', 'assignment-file', 'submission-file');
  CREATE TYPE "public"."enum__protected_documents_v_version_category" AS ENUM('learner-record', 'teacher-document', 'report', 'admission-document', 'school-notice', 'assignment-file', 'submission-file');
  CREATE TYPE "public"."enum_contact_messages_status" AS ENUM('new', 'in-progress', 'resolved', 'spam');
  CREATE TYPE "public"."enum__contact_messages_v_version_status" AS ENUM('new', 'in-progress', 'resolved', 'spam');
  CREATE TYPE "public"."enum_schools_status" AS ENUM('active', 'suspended', 'trial');
  CREATE TYPE "public"."enum_schools_plan" AS ENUM('trial', 'standard', 'premium');
  CREATE TYPE "public"."enum__schools_v_version_status" AS ENUM('active', 'suspended', 'trial');
  CREATE TYPE "public"."enum__schools_v_version_plan" AS ENUM('trial', 'standard', 'premium');
  CREATE TYPE "public"."enum_assignments_kind" AS ENUM('homework', 'assignment', 'test');
  CREATE TYPE "public"."enum_assignments_status" AS ENUM('draft', 'published', 'archived');
  CREATE TYPE "public"."enum__assignments_v_version_kind" AS ENUM('homework', 'assignment', 'test');
  CREATE TYPE "public"."enum__assignments_v_version_status" AS ENUM('draft', 'published', 'archived');
  CREATE TYPE "public"."enum_submissions_status" AS ENUM('not-started', 'in-progress', 'submitted', 'under-review', 'marked');
  CREATE TYPE "public"."enum__submissions_v_version_status" AS ENUM('not-started', 'in-progress', 'submitted', 'under-review', 'marked');
  CREATE TYPE "public"."enum_live_sessions_status" AS ENUM('scheduled', 'live', 'ended', 'cancelled');
  CREATE TYPE "public"."enum__live_sessions_v_version_status" AS ENUM('scheduled', 'live', 'ended', 'cancelled');
  CREATE TYPE "public"."enum_lessons_status" AS ENUM('draft', 'uploaded', 'processing', 'ready', 'failed');
  CREATE TYPE "public"."enum_lessons_approval_status" AS ENUM('pending', 'approved', 'rejected');
  CREATE TYPE "public"."enum_lessons_publish_status" AS ENUM('unpublished', 'published', 'archived');
  CREATE TYPE "public"."enum__lessons_v_version_status" AS ENUM('draft', 'uploaded', 'processing', 'ready', 'failed');
  CREATE TYPE "public"."enum__lessons_v_version_approval_status" AS ENUM('pending', 'approved', 'rejected');
  CREATE TYPE "public"."enum__lessons_v_version_publish_status" AS ENUM('unpublished', 'published', 'archived');
  CREATE TYPE "public"."enum_tests_questions_type" AS ENUM('mcq', 'truefalse', 'short', 'long');
  CREATE TYPE "public"."enum_tests_questions_correct_bool" AS ENUM('true', 'false');
  CREATE TYPE "public"."enum_tests_kind" AS ENUM('quiz', 'test', 'exam');
  CREATE TYPE "public"."enum_tests_term" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_tests_status" AS ENUM('draft', 'published', 'archived');
  CREATE TYPE "public"."enum__tests_v_version_questions_type" AS ENUM('mcq', 'truefalse', 'short', 'long');
  CREATE TYPE "public"."enum__tests_v_version_questions_correct_bool" AS ENUM('true', 'false');
  CREATE TYPE "public"."enum__tests_v_version_kind" AS ENUM('quiz', 'test', 'exam');
  CREATE TYPE "public"."enum__tests_v_version_term" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__tests_v_version_status" AS ENUM('draft', 'published', 'archived');
  CREATE TYPE "public"."enum_test_attempts_status" AS ENUM('in-progress', 'submitted', 'marked');
  CREATE TYPE "public"."enum__test_attempts_v_version_status" AS ENUM('in-progress', 'submitted', 'marked');
  CREATE TYPE "public"."enum_term_reports_term" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_term_reports_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__term_reports_v_version_term" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__term_reports_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_notifications_type" AS ENUM('assignment', 'result', 'live-lesson', 'lesson', 'absence', 'announcement', 'meeting', 'report', 'system');
  CREATE TYPE "public"."enum__notifications_v_version_type" AS ENUM('assignment', 'result', 'live-lesson', 'lesson', 'absence', 'announcement', 'meeting', 'report', 'system');
  CREATE TYPE "public"."enum_payload_llm_instructions_entity_type" AS ENUM('collection', 'global');
  CREATE TABLE "admins" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"figma_handle" varchar,
  	"figma_image_url" varchar,
  	"email" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "admins_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"_h_folders_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"_stored" boolean,
  	"_transforms" jsonb,
  	"original_filename" varchar,
  	"original_url" varchar,
  	"original_mime_type" varchar,
  	"original_filesize" numeric,
  	"original_width" numeric,
  	"original_height" numeric,
  	"original_prefix" varchar,
  	"original__objectkey" varchar,
  	"original__stored" boolean,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "media_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tags_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_media_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_alt" varchar NOT NULL,
  	"version__h_folders_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_url" varchar,
  	"version_thumbnail_u_r_l" varchar,
  	"version_filename" varchar,
  	"version_mime_type" varchar,
  	"version_filesize" numeric,
  	"version_width" numeric,
  	"version_height" numeric,
  	"version__stored" boolean,
  	"version__transforms" jsonb,
  	"version_original_filename" varchar,
  	"version_original_url" varchar,
  	"version_original_mime_type" varchar,
  	"version_original_filesize" numeric,
  	"version_original_width" numeric,
  	"version_original_height" numeric,
  	"version_original_prefix" varchar,
  	"version_original__objectkey" varchar,
  	"version_original__stored" boolean,
  	"version_focal_x" numeric,
  	"version_focal_y" numeric,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_media_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tags_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "folders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_h_folders_id" integer,
  	"name" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "folders_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_folders_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__h_folders_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_folders_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "tags" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_h_tags_id" integer,
  	"name" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "tags_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_tags_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__h_tags_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_tags_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "users_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"full_name" varchar NOT NULL,
  	"school_id" integer,
  	"phone" varchar,
  	"qualifications" varchar,
  	"employment_type" "enum_users_employment_type",
  	"employment_start" timestamp(3) with time zone,
  	"must_change_password" boolean DEFAULT false,
  	"teacher_id" varchar,
  	"status" "enum_users_status" DEFAULT 'active',
  	"mfa_required" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "users_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_users_v_version_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__users_v_version_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_users_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_full_name" varchar NOT NULL,
  	"version_school_id" integer,
  	"version_phone" varchar,
  	"version_qualifications" varchar,
  	"version_employment_type" "enum__users_v_version_employment_type",
  	"version_employment_start" timestamp(3) with time zone,
  	"version_must_change_password" boolean DEFAULT false,
  	"version_teacher_id" varchar,
  	"version_status" "enum__users_v_version_status" DEFAULT 'active',
  	"version_mfa_required" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_email" varchar NOT NULL,
  	"version_reset_password_token" varchar,
  	"version_reset_password_expiration" timestamp(3) with time zone,
  	"version_salt" varchar,
  	"version_hash" varchar,
  	"version_reset_password_requested_at" timestamp(3) with time zone,
  	"version_login_attempts" numeric DEFAULT 0,
  	"version_lock_until" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_users_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "grades_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "grades" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"school_id" integer,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"phase" "enum_grades_phase" NOT NULL,
  	"capacity" numeric DEFAULT 70,
  	"description" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "grades_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_grades_v_version_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_grades_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_school_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_phase" "enum__grades_v_version_phase" NOT NULL,
  	"version_capacity" numeric DEFAULT 70,
  	"version_description" varchar,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_grades_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "classes_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "classes_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"message" varchar NOT NULL,
  	"published_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "classes_homework" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"subject" varchar NOT NULL,
  	"due_date" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "classes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"grade_id" integer NOT NULL,
  	"stream" "enum_classes_stream" NOT NULL,
  	"class_teacher_id" integer,
  	"capacity" numeric DEFAULT 35,
  	"learner_count" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "classes_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_classes_v_version_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_classes_v_version_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"message" varchar NOT NULL,
  	"published_at" timestamp(3) with time zone NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_classes_v_version_homework" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"subject" varchar NOT NULL,
  	"due_date" timestamp(3) with time zone NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_classes_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_grade_id" integer NOT NULL,
  	"version_stream" "enum__classes_v_version_stream" NOT NULL,
  	"version_class_teacher_id" integer,
  	"version_capacity" numeric DEFAULT 35,
  	"version_learner_count" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_classes_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "staff_qualifications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"qualification" varchar NOT NULL
  );
  
  CREATE TABLE "staff_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"subject" varchar NOT NULL
  );
  
  CREATE TABLE "staff" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"school_id" integer,
  	"user_id" integer,
  	"full_name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"position" "enum_staff_position" NOT NULL,
  	"phase" "enum_staff_phase",
  	"photo_id" integer,
  	"biography" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"show_contact_details" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "staff_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_staff_v_version_qualifications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"qualification" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_staff_v_version_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"subject" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_staff_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_school_id" integer,
  	"version_user_id" integer,
  	"version_full_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_position" "enum__staff_v_version_position" NOT NULL,
  	"version_phase" "enum__staff_v_version_phase",
  	"version_photo_id" integer,
  	"version_biography" varchar,
  	"version_email" varchar,
  	"version_phone" varchar,
  	"version_show_contact_details" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_staff_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "learners_guardian_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "learners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"full_name" varchar NOT NULL,
  	"admission_number" varchar NOT NULL,
  	"date_of_birth" timestamp(3) with time zone NOT NULL,
  	"admission_date" timestamp(3) with time zone NOT NULL,
  	"grade_id" integer NOT NULL,
  	"class_id" integer NOT NULL,
  	"user_id" integer,
  	"status" "enum_learners_status" DEFAULT 'active',
  	"medical_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "learners_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"protected_documents_id" integer,
  	"admins_id" integer
  );
  
  CREATE TABLE "_learners_v_version_guardian_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_learners_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_full_name" varchar NOT NULL,
  	"version_admission_number" varchar NOT NULL,
  	"version_date_of_birth" timestamp(3) with time zone NOT NULL,
  	"version_admission_date" timestamp(3) with time zone NOT NULL,
  	"version_grade_id" integer NOT NULL,
  	"version_class_id" integer NOT NULL,
  	"version_user_id" integer,
  	"version_status" "enum__learners_v_version_status" DEFAULT 'active',
  	"version_medical_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_learners_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"protected_documents_id" integer,
  	"admins_id" integer
  );
  
  CREATE TABLE "admissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"reference" varchar,
  	"learner_full_name" varchar NOT NULL,
  	"learner_date_of_birth" timestamp(3) with time zone NOT NULL,
  	"grade_applying_for_id" integer NOT NULL,
  	"parent_full_name" varchar NOT NULL,
  	"parent_email" varchar NOT NULL,
  	"parent_phone" varchar NOT NULL,
  	"home_address" varchar NOT NULL,
  	"status" "enum_admissions_status" DEFAULT 'submitted',
  	"review_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "admissions_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_admissions_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_reference" varchar,
  	"version_learner_full_name" varchar NOT NULL,
  	"version_learner_date_of_birth" timestamp(3) with time zone NOT NULL,
  	"version_grade_applying_for_id" integer NOT NULL,
  	"version_parent_full_name" varchar NOT NULL,
  	"version_parent_email" varchar NOT NULL,
  	"version_parent_phone" varchar NOT NULL,
  	"version_home_address" varchar NOT NULL,
  	"version_status" "enum__admissions_v_version_status" DEFAULT 'submitted',
  	"version_review_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_admissions_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"category" "enum_events_category" NOT NULL,
  	"start_date" timestamp(3) with time zone NOT NULL,
  	"end_date" timestamp(3) with time zone,
  	"location" varchar,
  	"description" varchar,
  	"published" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "events_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_events_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_category" "enum__events_v_version_category" NOT NULL,
  	"version_start_date" timestamp(3) with time zone NOT NULL,
  	"version_end_date" timestamp(3) with time zone,
  	"version_location" varchar,
  	"version_description" varchar,
  	"version_published" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_events_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "news" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"category" "enum_news_category",
  	"excerpt" varchar,
  	"body" jsonb,
  	"featured_image_id" integer,
  	"published_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_news_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "news_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_news_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_category" "enum__news_v_version_category",
  	"version_excerpt" varchar,
  	"version_body" jsonb,
  	"version_featured_image_id" integer,
  	"version_published_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__news_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"published_locale" "enum__news_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_news_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "attendance" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"date" timestamp(3) with time zone NOT NULL,
  	"learner_id" integer NOT NULL,
  	"class_id" integer NOT NULL,
  	"status" "enum_attendance_status" NOT NULL,
  	"note" varchar,
  	"captured_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "attendance_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_attendance_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_date" timestamp(3) with time zone NOT NULL,
  	"version_learner_id" integer NOT NULL,
  	"version_class_id" integer NOT NULL,
  	"version_status" "enum__attendance_v_version_status" NOT NULL,
  	"version_note" varchar,
  	"version_captured_by_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_attendance_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "assessments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"title" varchar NOT NULL,
  	"learner_id" integer NOT NULL,
  	"subject" varchar NOT NULL,
  	"term" "enum_assessments_term" NOT NULL,
  	"score" numeric NOT NULL,
  	"total" numeric NOT NULL,
  	"percentage" numeric,
  	"teacher_comment" varchar,
  	"test_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "assessments_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_assessments_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_learner_id" integer NOT NULL,
  	"version_subject" varchar NOT NULL,
  	"version_term" "enum__assessments_v_version_term" NOT NULL,
  	"version_score" numeric NOT NULL,
  	"version_total" numeric NOT NULL,
  	"version_percentage" numeric,
  	"version_teacher_comment" varchar,
  	"version_test_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_assessments_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "protected_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"title" varchar NOT NULL,
  	"category" "enum_protected_documents_category" NOT NULL,
  	"owner_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"_stored" boolean,
  	"_transforms" jsonb,
  	"original_filename" varchar,
  	"original_url" varchar,
  	"original_mime_type" varchar,
  	"original_filesize" numeric,
  	"original_width" numeric,
  	"original_height" numeric,
  	"original_prefix" varchar,
  	"original__objectkey" varchar,
  	"original__stored" boolean,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "protected_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_protected_documents_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_category" "enum__protected_documents_v_version_category" NOT NULL,
  	"version_owner_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_url" varchar,
  	"version_thumbnail_u_r_l" varchar,
  	"version_filename" varchar,
  	"version_mime_type" varchar,
  	"version_filesize" numeric,
  	"version_width" numeric,
  	"version_height" numeric,
  	"version__stored" boolean,
  	"version__transforms" jsonb,
  	"version_original_filename" varchar,
  	"version_original_url" varchar,
  	"version_original_mime_type" varchar,
  	"version_original_filesize" numeric,
  	"version_original_width" numeric,
  	"version_original_height" numeric,
  	"version_original_prefix" varchar,
  	"version_original__objectkey" varchar,
  	"version_original__stored" boolean,
  	"version_focal_x" numeric,
  	"version_focal_y" numeric,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_protected_documents_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "contact_messages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"reference" varchar,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"subject" varchar NOT NULL,
  	"message" varchar NOT NULL,
  	"status" "enum_contact_messages_status" DEFAULT 'new',
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "contact_messages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_contact_messages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_reference" varchar,
  	"version_name" varchar NOT NULL,
  	"version_email" varchar NOT NULL,
  	"version_subject" varchar NOT NULL,
  	"version_message" varchar NOT NULL,
  	"version_status" "enum__contact_messages_v_version_status" DEFAULT 'new',
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_contact_messages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "schools" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"emis_number" varchar,
  	"province" varchar DEFAULT 'Gauteng',
  	"address" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"status" "enum_schools_status" DEFAULT 'active',
  	"plan" "enum_schools_plan" DEFAULT 'standard',
  	"live_recording_enabled" boolean DEFAULT false,
  	"storage_quota_gb" numeric DEFAULT 50,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "schools_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_schools_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_emis_number" varchar,
  	"version_province" varchar DEFAULT 'Gauteng',
  	"version_address" varchar,
  	"version_email" varchar,
  	"version_phone" varchar,
  	"version_status" "enum__schools_v_version_status" DEFAULT 'active',
  	"version_plan" "enum__schools_v_version_plan" DEFAULT 'standard',
  	"version_live_recording_enabled" boolean DEFAULT false,
  	"version_storage_quota_gb" numeric DEFAULT 50,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_schools_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "subjects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"name" varchar NOT NULL,
  	"code" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "subjects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"grades_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_subjects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_code" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_subjects_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"grades_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "teacher_assignments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"teacher_id" integer NOT NULL,
  	"class_id" integer NOT NULL,
  	"subject_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "teacher_assignments_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_teacher_assignments_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_teacher_id" integer NOT NULL,
  	"version_class_id" integer NOT NULL,
  	"version_subject_id" integer NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_teacher_assignments_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "assignments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"title" varchar NOT NULL,
  	"kind" "enum_assignments_kind" DEFAULT 'homework' NOT NULL,
  	"instructions" varchar,
  	"class_id" integer NOT NULL,
  	"subject_id" integer NOT NULL,
  	"teacher_id" integer,
  	"due_date" timestamp(3) with time zone NOT NULL,
  	"total_marks" numeric DEFAULT 10,
  	"status" "enum_assignments_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "assignments_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"protected_documents_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_assignments_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_kind" "enum__assignments_v_version_kind" DEFAULT 'homework' NOT NULL,
  	"version_instructions" varchar,
  	"version_class_id" integer NOT NULL,
  	"version_subject_id" integer NOT NULL,
  	"version_teacher_id" integer,
  	"version_due_date" timestamp(3) with time zone NOT NULL,
  	"version_total_marks" numeric DEFAULT 10,
  	"version_status" "enum__assignments_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_assignments_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"protected_documents_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"assignment_id" integer NOT NULL,
  	"learner_id" integer NOT NULL,
  	"answer_text" varchar,
  	"status" "enum_submissions_status" DEFAULT 'in-progress',
  	"submitted_at" timestamp(3) with time zone,
  	"mark" numeric,
  	"feedback" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "submissions_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"protected_documents_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_submissions_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_assignment_id" integer NOT NULL,
  	"version_learner_id" integer NOT NULL,
  	"version_answer_text" varchar,
  	"version_status" "enum__submissions_v_version_status" DEFAULT 'in-progress',
  	"version_submitted_at" timestamp(3) with time zone,
  	"version_mark" numeric,
  	"version_feedback" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_submissions_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"protected_documents_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "live_sessions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"class_id" integer NOT NULL,
  	"subject_id" integer NOT NULL,
  	"teacher_id" integer,
  	"scheduled_at" timestamp(3) with time zone NOT NULL,
  	"status" "enum_live_sessions_status" DEFAULT 'scheduled',
  	"started_at" timestamp(3) with time zone,
  	"ended_at" timestamp(3) with time zone,
  	"room_name" varchar,
  	"recording_enabled" boolean DEFAULT false,
  	"reminder_sent" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "live_sessions_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_live_sessions_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_description" varchar,
  	"version_class_id" integer NOT NULL,
  	"version_subject_id" integer NOT NULL,
  	"version_teacher_id" integer,
  	"version_scheduled_at" timestamp(3) with time zone NOT NULL,
  	"version_status" "enum__live_sessions_v_version_status" DEFAULT 'scheduled',
  	"version_started_at" timestamp(3) with time zone,
  	"version_ended_at" timestamp(3) with time zone,
  	"version_room_name" varchar,
  	"version_recording_enabled" boolean DEFAULT false,
  	"version_reminder_sent" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_live_sessions_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "live_attendance" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"session_id" integer NOT NULL,
  	"learner_id" integer NOT NULL,
  	"joined_at" timestamp(3) with time zone NOT NULL,
  	"last_joined_at" timestamp(3) with time zone,
  	"left_at" timestamp(3) with time zone,
  	"total_seconds" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "live_attendance_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_live_attendance_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_session_id" integer NOT NULL,
  	"version_learner_id" integer NOT NULL,
  	"version_joined_at" timestamp(3) with time zone NOT NULL,
  	"version_last_joined_at" timestamp(3) with time zone,
  	"version_left_at" timestamp(3) with time zone,
  	"version_total_seconds" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_live_attendance_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "lessons_materials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar,
  	"mime" varchar,
  	"size" numeric
  );
  
  CREATE TABLE "lessons_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"at_seconds" numeric NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "lessons" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"teacher_id" integer,
  	"subject_id" integer NOT NULL,
  	"topic" varchar,
  	"status" "enum_lessons_status" DEFAULT 'draft',
  	"processing_error" varchar,
  	"video_key" varchar,
  	"video_name" varchar,
  	"video_size" numeric,
  	"hls_prefix" varchar,
  	"thumbnail_key" varchar,
  	"has_thumbnail" boolean DEFAULT false,
  	"duration_seconds" numeric,
  	"renditions" varchar,
  	"trim_start_seconds" numeric,
  	"trim_end_seconds" numeric,
  	"approval_status" "enum_lessons_approval_status" DEFAULT 'pending',
  	"review_note" varchar,
  	"reviewed_by_id" integer,
  	"reviewed_at" timestamp(3) with time zone,
  	"publish_status" "enum_lessons_publish_status" DEFAULT 'unpublished',
  	"publish_at" timestamp(3) with time zone,
  	"notified" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "lessons_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"classes_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_lessons_v_version_materials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar,
  	"mime" varchar,
  	"size" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v_version_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"at_seconds" numeric NOT NULL,
  	"title" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_description" varchar,
  	"version_teacher_id" integer,
  	"version_subject_id" integer NOT NULL,
  	"version_topic" varchar,
  	"version_status" "enum__lessons_v_version_status" DEFAULT 'draft',
  	"version_processing_error" varchar,
  	"version_video_key" varchar,
  	"version_video_name" varchar,
  	"version_video_size" numeric,
  	"version_hls_prefix" varchar,
  	"version_thumbnail_key" varchar,
  	"version_has_thumbnail" boolean DEFAULT false,
  	"version_duration_seconds" numeric,
  	"version_renditions" varchar,
  	"version_trim_start_seconds" numeric,
  	"version_trim_end_seconds" numeric,
  	"version_approval_status" "enum__lessons_v_version_approval_status" DEFAULT 'pending',
  	"version_review_note" varchar,
  	"version_reviewed_by_id" integer,
  	"version_reviewed_at" timestamp(3) with time zone,
  	"version_publish_status" "enum__lessons_v_version_publish_status" DEFAULT 'unpublished',
  	"version_publish_at" timestamp(3) with time zone,
  	"version_notified" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_lessons_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"classes_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "lesson_progress" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"lesson_id" integer NOT NULL,
  	"learner_id" integer NOT NULL,
  	"position_seconds" numeric DEFAULT 0,
  	"percent" numeric DEFAULT 0,
  	"completed" boolean DEFAULT false,
  	"last_watched_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "lesson_progress_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_lesson_progress_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_lesson_id" integer NOT NULL,
  	"version_learner_id" integer NOT NULL,
  	"version_position_seconds" numeric DEFAULT 0,
  	"version_percent" numeric DEFAULT 0,
  	"version_completed" boolean DEFAULT false,
  	"version_last_watched_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_lesson_progress_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "tests_questions_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "tests_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" "enum_tests_questions_type" NOT NULL,
  	"prompt" varchar NOT NULL,
  	"marks" numeric DEFAULT 1 NOT NULL,
  	"correct_index" numeric,
  	"correct_bool" "enum_tests_questions_correct_bool",
  	"accepted_answers" varchar,
  	"model_answer" varchar
  );
  
  CREATE TABLE "tests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"title" varchar NOT NULL,
  	"kind" "enum_tests_kind" DEFAULT 'test',
  	"instructions" varchar,
  	"class_id" integer NOT NULL,
  	"subject_id" integer NOT NULL,
  	"teacher_id" integer,
  	"term" "enum_tests_term" NOT NULL,
  	"time_limit_minutes" numeric,
  	"opens_at" timestamp(3) with time zone,
  	"closes_at" timestamp(3) with time zone,
  	"show_answers" boolean DEFAULT false,
  	"status" "enum_tests_status" DEFAULT 'draft',
  	"question_count" numeric,
  	"total_marks" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "tests_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_tests_v_version_questions_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tests_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" "enum__tests_v_version_questions_type" NOT NULL,
  	"prompt" varchar NOT NULL,
  	"marks" numeric DEFAULT 1 NOT NULL,
  	"correct_index" numeric,
  	"correct_bool" "enum__tests_v_version_questions_correct_bool",
  	"accepted_answers" varchar,
  	"model_answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tests_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_kind" "enum__tests_v_version_kind" DEFAULT 'test',
  	"version_instructions" varchar,
  	"version_class_id" integer NOT NULL,
  	"version_subject_id" integer NOT NULL,
  	"version_teacher_id" integer,
  	"version_term" "enum__tests_v_version_term" NOT NULL,
  	"version_time_limit_minutes" numeric,
  	"version_opens_at" timestamp(3) with time zone,
  	"version_closes_at" timestamp(3) with time zone,
  	"version_show_answers" boolean DEFAULT false,
  	"version_status" "enum__tests_v_version_status" DEFAULT 'draft',
  	"version_question_count" numeric,
  	"version_total_marks" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_tests_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "test_attempts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"test_id" integer NOT NULL,
  	"learner_id" integer NOT NULL,
  	"status" "enum_test_attempts_status" DEFAULT 'in-progress',
  	"started_at" timestamp(3) with time zone NOT NULL,
  	"deadline_at" timestamp(3) with time zone,
  	"submitted_at" timestamp(3) with time zone,
  	"answers" jsonb,
  	"marks" jsonb,
  	"total_marks" numeric,
  	"total_available" numeric,
  	"percentage" numeric,
  	"pending_manual" numeric,
  	"auto_submitted" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "test_attempts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_test_attempts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_test_id" integer NOT NULL,
  	"version_learner_id" integer NOT NULL,
  	"version_status" "enum__test_attempts_v_version_status" DEFAULT 'in-progress',
  	"version_started_at" timestamp(3) with time zone NOT NULL,
  	"version_deadline_at" timestamp(3) with time zone,
  	"version_submitted_at" timestamp(3) with time zone,
  	"version_answers" jsonb,
  	"version_marks" jsonb,
  	"version_total_marks" numeric,
  	"version_total_available" numeric,
  	"version_percentage" numeric,
  	"version_pending_manual" numeric,
  	"version_auto_submitted" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_test_attempts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "term_reports_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"subject" varchar NOT NULL,
  	"percentage" numeric,
  	"level" numeric,
  	"descriptor" varchar,
  	"assessment_count" numeric,
  	"comment" varchar
  );
  
  CREATE TABLE "term_reports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"learner_id" integer NOT NULL,
  	"term" "enum_term_reports_term" NOT NULL,
  	"year" numeric DEFAULT 2027,
  	"status" "enum_term_reports_status" DEFAULT 'draft',
  	"overall_percentage" numeric,
  	"attendance_present" numeric,
  	"attendance_absent" numeric,
  	"attendance_late" numeric,
  	"attendance_excused" numeric,
  	"overall_comment" varchar,
  	"generated_at" timestamp(3) with time zone,
  	"published_at" timestamp(3) with time zone,
  	"published_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "term_reports_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_term_reports_v_version_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"subject" varchar NOT NULL,
  	"percentage" numeric,
  	"level" numeric,
  	"descriptor" varchar,
  	"assessment_count" numeric,
  	"comment" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_term_reports_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_learner_id" integer NOT NULL,
  	"version_term" "enum__term_reports_v_version_term" NOT NULL,
  	"version_year" numeric DEFAULT 2027,
  	"version_status" "enum__term_reports_v_version_status" DEFAULT 'draft',
  	"version_overall_percentage" numeric,
  	"version_attendance_present" numeric,
  	"version_attendance_absent" numeric,
  	"version_attendance_late" numeric,
  	"version_attendance_excused" numeric,
  	"version_overall_comment" varchar,
  	"version_generated_at" timestamp(3) with time zone,
  	"version_published_at" timestamp(3) with time zone,
  	"version_published_by_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_term_reports_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "notifications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"recipient_id" integer NOT NULL,
  	"type" "enum_notifications_type" NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"link" varchar,
  	"read_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "notifications_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_notifications_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_recipient_id" integer NOT NULL,
  	"version_type" "enum__notifications_v_version_type" NOT NULL,
  	"version_title" varchar NOT NULL,
  	"version_body" varchar,
  	"version_link" varchar,
  	"version_read_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_notifications_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "audit_logs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"school_id" integer,
  	"actor_id" integer,
  	"action" varchar NOT NULL,
  	"collection_slug" varchar NOT NULL,
  	"document_id" varchar,
  	"summary" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "audit_logs_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_audit_logs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_school_id" integer,
  	"version_actor_id" integer,
  	"version_action" varchar NOT NULL,
  	"version_collection_slug" varchar NOT NULL,
  	"version_document_id" varchar,
  	"version_summary" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_audit_logs_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"media_id" integer,
  	"folders_id" integer,
  	"tags_id" integer,
  	"users_id" integer,
  	"grades_id" integer,
  	"classes_id" integer,
  	"staff_id" integer,
  	"learners_id" integer,
  	"admissions_id" integer,
  	"events_id" integer,
  	"news_id" integer,
  	"attendance_id" integer,
  	"assessments_id" integer,
  	"protected_documents_id" integer,
  	"contact_messages_id" integer,
  	"schools_id" integer,
  	"subjects_id" integer,
  	"teacher_assignments_id" integer,
  	"assignments_id" integer,
  	"submissions_id" integer,
  	"live_sessions_id" integer,
  	"live_attendance_id" integer,
  	"lessons_id" integer,
  	"lesson_progress_id" integer,
  	"tests_id" integer,
  	"test_attempts_id" integer,
  	"term_reports_id" integer,
  	"notifications_id" integer,
  	"audit_logs_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_llm_instructions" (
  	"id" varchar PRIMARY KEY NOT NULL,
  	"entity_slug" varchar NOT NULL,
  	"entity_type" "enum_payload_llm_instructions_entity_type" NOT NULL,
  	"additional_instructions" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_llm_instructions_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" varchar NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  ALTER TABLE "admins_rels" ADD CONSTRAINT "admins_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admins_rels" ADD CONSTRAINT "admins_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admins_rels" ADD CONSTRAINT "admins_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media" ADD CONSTRAINT "media__h_folders_id_folders_id_fk" FOREIGN KEY ("_h_folders_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v" ADD CONSTRAINT "_media_v_parent_id_media_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_media_v" ADD CONSTRAINT "_media_v_version__h_folders_id_folders_id_fk" FOREIGN KEY ("version__h_folders_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_media_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "folders" ADD CONSTRAINT "folders__h_folders_id_folders_id_fk" FOREIGN KEY ("_h_folders_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "folders_rels" ADD CONSTRAINT "folders_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."folders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "folders_rels" ADD CONSTRAINT "folders_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "folders_rels" ADD CONSTRAINT "folders_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_folders_v" ADD CONSTRAINT "_folders_v_parent_id_folders_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_folders_v" ADD CONSTRAINT "_folders_v_version__h_folders_id_folders_id_fk" FOREIGN KEY ("version__h_folders_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_folders_v_rels" ADD CONSTRAINT "_folders_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_folders_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_folders_v_rels" ADD CONSTRAINT "_folders_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_folders_v_rels" ADD CONSTRAINT "_folders_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tags" ADD CONSTRAINT "tags__h_tags_id_tags_id_fk" FOREIGN KEY ("_h_tags_id") REFERENCES "public"."tags"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tags_rels" ADD CONSTRAINT "tags_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tags_rels" ADD CONSTRAINT "tags_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tags_rels" ADD CONSTRAINT "tags_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tags_v" ADD CONSTRAINT "_tags_v_parent_id_tags_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tags"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tags_v" ADD CONSTRAINT "_tags_v_version__h_tags_id_tags_id_fk" FOREIGN KEY ("version__h_tags_id") REFERENCES "public"."tags"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tags_v_rels" ADD CONSTRAINT "_tags_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_tags_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tags_v_rels" ADD CONSTRAINT "_tags_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tags_v_rels" ADD CONSTRAINT "_tags_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users" ADD CONSTRAINT "users_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_version_roles" ADD CONSTRAINT "_users_v_version_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_users_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v" ADD CONSTRAINT "_users_v_parent_id_users_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_users_v" ADD CONSTRAINT "_users_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_users_v_rels" ADD CONSTRAINT "_users_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_users_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_rels" ADD CONSTRAINT "_users_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_rels" ADD CONSTRAINT "_users_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "grades_subjects" ADD CONSTRAINT "grades_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."grades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "grades" ADD CONSTRAINT "grades_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "grades_rels" ADD CONSTRAINT "grades_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."grades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "grades_rels" ADD CONSTRAINT "grades_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "grades_rels" ADD CONSTRAINT "grades_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_grades_v_version_subjects" ADD CONSTRAINT "_grades_v_version_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_grades_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_grades_v" ADD CONSTRAINT "_grades_v_parent_id_grades_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."grades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grades_v" ADD CONSTRAINT "_grades_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grades_v_rels" ADD CONSTRAINT "_grades_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_grades_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_grades_v_rels" ADD CONSTRAINT "_grades_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_grades_v_rels" ADD CONSTRAINT "_grades_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "classes_subjects" ADD CONSTRAINT "classes_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "classes_announcements" ADD CONSTRAINT "classes_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "classes_homework" ADD CONSTRAINT "classes_homework_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "classes" ADD CONSTRAINT "classes_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "classes" ADD CONSTRAINT "classes_grade_id_grades_id_fk" FOREIGN KEY ("grade_id") REFERENCES "public"."grades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "classes" ADD CONSTRAINT "classes_class_teacher_id_staff_id_fk" FOREIGN KEY ("class_teacher_id") REFERENCES "public"."staff"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "classes_rels" ADD CONSTRAINT "classes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "classes_rels" ADD CONSTRAINT "classes_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "classes_rels" ADD CONSTRAINT "classes_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_classes_v_version_subjects" ADD CONSTRAINT "_classes_v_version_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_classes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_classes_v_version_announcements" ADD CONSTRAINT "_classes_v_version_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_classes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_classes_v_version_homework" ADD CONSTRAINT "_classes_v_version_homework_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_classes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_classes_v" ADD CONSTRAINT "_classes_v_parent_id_classes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_classes_v" ADD CONSTRAINT "_classes_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_classes_v" ADD CONSTRAINT "_classes_v_version_grade_id_grades_id_fk" FOREIGN KEY ("version_grade_id") REFERENCES "public"."grades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_classes_v" ADD CONSTRAINT "_classes_v_version_class_teacher_id_staff_id_fk" FOREIGN KEY ("version_class_teacher_id") REFERENCES "public"."staff"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_classes_v_rels" ADD CONSTRAINT "_classes_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_classes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_classes_v_rels" ADD CONSTRAINT "_classes_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_classes_v_rels" ADD CONSTRAINT "_classes_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "staff_qualifications" ADD CONSTRAINT "staff_qualifications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."staff"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "staff_subjects" ADD CONSTRAINT "staff_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."staff"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "staff" ADD CONSTRAINT "staff_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "staff" ADD CONSTRAINT "staff_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "staff" ADD CONSTRAINT "staff_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "staff_rels" ADD CONSTRAINT "staff_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."staff"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "staff_rels" ADD CONSTRAINT "staff_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "staff_rels" ADD CONSTRAINT "staff_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_staff_v_version_qualifications" ADD CONSTRAINT "_staff_v_version_qualifications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_staff_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_staff_v_version_subjects" ADD CONSTRAINT "_staff_v_version_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_staff_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_staff_v" ADD CONSTRAINT "_staff_v_parent_id_staff_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."staff"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_staff_v" ADD CONSTRAINT "_staff_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_staff_v" ADD CONSTRAINT "_staff_v_version_user_id_users_id_fk" FOREIGN KEY ("version_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_staff_v" ADD CONSTRAINT "_staff_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_staff_v_rels" ADD CONSTRAINT "_staff_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_staff_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_staff_v_rels" ADD CONSTRAINT "_staff_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_staff_v_rels" ADD CONSTRAINT "_staff_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "learners_guardian_emails" ADD CONSTRAINT "learners_guardian_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "learners" ADD CONSTRAINT "learners_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "learners" ADD CONSTRAINT "learners_grade_id_grades_id_fk" FOREIGN KEY ("grade_id") REFERENCES "public"."grades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "learners" ADD CONSTRAINT "learners_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "learners" ADD CONSTRAINT "learners_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "learners_rels" ADD CONSTRAINT "learners_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "learners_rels" ADD CONSTRAINT "learners_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "learners_rels" ADD CONSTRAINT "learners_rels_protected_documents_fk" FOREIGN KEY ("protected_documents_id") REFERENCES "public"."protected_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "learners_rels" ADD CONSTRAINT "learners_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_learners_v_version_guardian_emails" ADD CONSTRAINT "_learners_v_version_guardian_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_learners_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_learners_v" ADD CONSTRAINT "_learners_v_parent_id_learners_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_learners_v" ADD CONSTRAINT "_learners_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_learners_v" ADD CONSTRAINT "_learners_v_version_grade_id_grades_id_fk" FOREIGN KEY ("version_grade_id") REFERENCES "public"."grades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_learners_v" ADD CONSTRAINT "_learners_v_version_class_id_classes_id_fk" FOREIGN KEY ("version_class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_learners_v" ADD CONSTRAINT "_learners_v_version_user_id_users_id_fk" FOREIGN KEY ("version_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_learners_v_rels" ADD CONSTRAINT "_learners_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_learners_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_learners_v_rels" ADD CONSTRAINT "_learners_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_learners_v_rels" ADD CONSTRAINT "_learners_v_rels_protected_documents_fk" FOREIGN KEY ("protected_documents_id") REFERENCES "public"."protected_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_learners_v_rels" ADD CONSTRAINT "_learners_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admissions" ADD CONSTRAINT "admissions_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "admissions" ADD CONSTRAINT "admissions_grade_applying_for_id_grades_id_fk" FOREIGN KEY ("grade_applying_for_id") REFERENCES "public"."grades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "admissions_rels" ADD CONSTRAINT "admissions_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."admissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admissions_rels" ADD CONSTRAINT "admissions_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admissions_rels" ADD CONSTRAINT "admissions_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_admissions_v" ADD CONSTRAINT "_admissions_v_parent_id_admissions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."admissions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_admissions_v" ADD CONSTRAINT "_admissions_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_admissions_v" ADD CONSTRAINT "_admissions_v_version_grade_applying_for_id_grades_id_fk" FOREIGN KEY ("version_grade_applying_for_id") REFERENCES "public"."grades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_admissions_v_rels" ADD CONSTRAINT "_admissions_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_admissions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_admissions_v_rels" ADD CONSTRAINT "_admissions_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_admissions_v_rels" ADD CONSTRAINT "_admissions_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_parent_id_events_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news_rels" ADD CONSTRAINT "news_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news_rels" ADD CONSTRAINT "news_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news_rels" ADD CONSTRAINT "news_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_parent_id_news_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."news"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v_rels" ADD CONSTRAINT "_news_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_news_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_news_v_rels" ADD CONSTRAINT "_news_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_news_v_rels" ADD CONSTRAINT "_news_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "attendance" ADD CONSTRAINT "attendance_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "attendance" ADD CONSTRAINT "attendance_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "attendance" ADD CONSTRAINT "attendance_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "attendance" ADD CONSTRAINT "attendance_captured_by_id_users_id_fk" FOREIGN KEY ("captured_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "attendance_rels" ADD CONSTRAINT "attendance_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."attendance"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "attendance_rels" ADD CONSTRAINT "attendance_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "attendance_rels" ADD CONSTRAINT "attendance_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_attendance_v" ADD CONSTRAINT "_attendance_v_parent_id_attendance_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."attendance"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_attendance_v" ADD CONSTRAINT "_attendance_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_attendance_v" ADD CONSTRAINT "_attendance_v_version_learner_id_learners_id_fk" FOREIGN KEY ("version_learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_attendance_v" ADD CONSTRAINT "_attendance_v_version_class_id_classes_id_fk" FOREIGN KEY ("version_class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_attendance_v" ADD CONSTRAINT "_attendance_v_version_captured_by_id_users_id_fk" FOREIGN KEY ("version_captured_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_attendance_v_rels" ADD CONSTRAINT "_attendance_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_attendance_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_attendance_v_rels" ADD CONSTRAINT "_attendance_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_attendance_v_rels" ADD CONSTRAINT "_attendance_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "assessments" ADD CONSTRAINT "assessments_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "assessments" ADD CONSTRAINT "assessments_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "assessments" ADD CONSTRAINT "assessments_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "assessments_rels" ADD CONSTRAINT "assessments_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."assessments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "assessments_rels" ADD CONSTRAINT "assessments_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "assessments_rels" ADD CONSTRAINT "assessments_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_assessments_v" ADD CONSTRAINT "_assessments_v_parent_id_assessments_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."assessments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assessments_v" ADD CONSTRAINT "_assessments_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assessments_v" ADD CONSTRAINT "_assessments_v_version_learner_id_learners_id_fk" FOREIGN KEY ("version_learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assessments_v" ADD CONSTRAINT "_assessments_v_version_test_id_tests_id_fk" FOREIGN KEY ("version_test_id") REFERENCES "public"."tests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assessments_v_rels" ADD CONSTRAINT "_assessments_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_assessments_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_assessments_v_rels" ADD CONSTRAINT "_assessments_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_assessments_v_rels" ADD CONSTRAINT "_assessments_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "protected_documents" ADD CONSTRAINT "protected_documents_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "protected_documents" ADD CONSTRAINT "protected_documents_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "protected_documents_rels" ADD CONSTRAINT "protected_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."protected_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "protected_documents_rels" ADD CONSTRAINT "protected_documents_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "protected_documents_rels" ADD CONSTRAINT "protected_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_protected_documents_v" ADD CONSTRAINT "_protected_documents_v_parent_id_protected_documents_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."protected_documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_protected_documents_v" ADD CONSTRAINT "_protected_documents_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_protected_documents_v" ADD CONSTRAINT "_protected_documents_v_version_owner_id_users_id_fk" FOREIGN KEY ("version_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_protected_documents_v_rels" ADD CONSTRAINT "_protected_documents_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_protected_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_protected_documents_v_rels" ADD CONSTRAINT "_protected_documents_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_protected_documents_v_rels" ADD CONSTRAINT "_protected_documents_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_messages" ADD CONSTRAINT "contact_messages_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "contact_messages_rels" ADD CONSTRAINT "contact_messages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."contact_messages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_messages_rels" ADD CONSTRAINT "contact_messages_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_messages_rels" ADD CONSTRAINT "contact_messages_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_contact_messages_v" ADD CONSTRAINT "_contact_messages_v_parent_id_contact_messages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."contact_messages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_contact_messages_v" ADD CONSTRAINT "_contact_messages_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_contact_messages_v_rels" ADD CONSTRAINT "_contact_messages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_contact_messages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_contact_messages_v_rels" ADD CONSTRAINT "_contact_messages_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_contact_messages_v_rels" ADD CONSTRAINT "_contact_messages_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "schools_rels" ADD CONSTRAINT "schools_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."schools"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "schools_rels" ADD CONSTRAINT "schools_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "schools_rels" ADD CONSTRAINT "schools_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_schools_v" ADD CONSTRAINT "_schools_v_parent_id_schools_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_schools_v_rels" ADD CONSTRAINT "_schools_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_schools_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_schools_v_rels" ADD CONSTRAINT "_schools_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_schools_v_rels" ADD CONSTRAINT "_schools_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects" ADD CONSTRAINT "subjects_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "subjects_rels" ADD CONSTRAINT "subjects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects_rels" ADD CONSTRAINT "subjects_rels_grades_fk" FOREIGN KEY ("grades_id") REFERENCES "public"."grades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects_rels" ADD CONSTRAINT "subjects_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects_rels" ADD CONSTRAINT "subjects_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_subjects_v" ADD CONSTRAINT "_subjects_v_parent_id_subjects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_subjects_v" ADD CONSTRAINT "_subjects_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_subjects_v_rels" ADD CONSTRAINT "_subjects_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_subjects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_subjects_v_rels" ADD CONSTRAINT "_subjects_v_rels_grades_fk" FOREIGN KEY ("grades_id") REFERENCES "public"."grades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_subjects_v_rels" ADD CONSTRAINT "_subjects_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_subjects_v_rels" ADD CONSTRAINT "_subjects_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teacher_assignments" ADD CONSTRAINT "teacher_assignments_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teacher_assignments" ADD CONSTRAINT "teacher_assignments_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teacher_assignments" ADD CONSTRAINT "teacher_assignments_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teacher_assignments" ADD CONSTRAINT "teacher_assignments_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teacher_assignments_rels" ADD CONSTRAINT "teacher_assignments_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."teacher_assignments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teacher_assignments_rels" ADD CONSTRAINT "teacher_assignments_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teacher_assignments_rels" ADD CONSTRAINT "teacher_assignments_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teacher_assignments_v" ADD CONSTRAINT "_teacher_assignments_v_parent_id_teacher_assignments_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."teacher_assignments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teacher_assignments_v" ADD CONSTRAINT "_teacher_assignments_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teacher_assignments_v" ADD CONSTRAINT "_teacher_assignments_v_version_teacher_id_users_id_fk" FOREIGN KEY ("version_teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teacher_assignments_v" ADD CONSTRAINT "_teacher_assignments_v_version_class_id_classes_id_fk" FOREIGN KEY ("version_class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teacher_assignments_v" ADD CONSTRAINT "_teacher_assignments_v_version_subject_id_subjects_id_fk" FOREIGN KEY ("version_subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teacher_assignments_v_rels" ADD CONSTRAINT "_teacher_assignments_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_teacher_assignments_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teacher_assignments_v_rels" ADD CONSTRAINT "_teacher_assignments_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teacher_assignments_v_rels" ADD CONSTRAINT "_teacher_assignments_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "assignments" ADD CONSTRAINT "assignments_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "assignments" ADD CONSTRAINT "assignments_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "assignments" ADD CONSTRAINT "assignments_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "assignments" ADD CONSTRAINT "assignments_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "assignments_rels" ADD CONSTRAINT "assignments_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."assignments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "assignments_rels" ADD CONSTRAINT "assignments_rels_protected_documents_fk" FOREIGN KEY ("protected_documents_id") REFERENCES "public"."protected_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "assignments_rels" ADD CONSTRAINT "assignments_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "assignments_rels" ADD CONSTRAINT "assignments_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_assignments_v" ADD CONSTRAINT "_assignments_v_parent_id_assignments_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."assignments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assignments_v" ADD CONSTRAINT "_assignments_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assignments_v" ADD CONSTRAINT "_assignments_v_version_class_id_classes_id_fk" FOREIGN KEY ("version_class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assignments_v" ADD CONSTRAINT "_assignments_v_version_subject_id_subjects_id_fk" FOREIGN KEY ("version_subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assignments_v" ADD CONSTRAINT "_assignments_v_version_teacher_id_users_id_fk" FOREIGN KEY ("version_teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_assignments_v_rels" ADD CONSTRAINT "_assignments_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_assignments_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_assignments_v_rels" ADD CONSTRAINT "_assignments_v_rels_protected_documents_fk" FOREIGN KEY ("protected_documents_id") REFERENCES "public"."protected_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_assignments_v_rels" ADD CONSTRAINT "_assignments_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_assignments_v_rels" ADD CONSTRAINT "_assignments_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_assignment_id_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."assignments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submissions_rels" ADD CONSTRAINT "submissions_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "submissions_rels" ADD CONSTRAINT "submissions_rels_protected_documents_fk" FOREIGN KEY ("protected_documents_id") REFERENCES "public"."protected_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "submissions_rels" ADD CONSTRAINT "submissions_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "submissions_rels" ADD CONSTRAINT "submissions_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_submissions_v" ADD CONSTRAINT "_submissions_v_parent_id_submissions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."submissions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_submissions_v" ADD CONSTRAINT "_submissions_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_submissions_v" ADD CONSTRAINT "_submissions_v_version_assignment_id_assignments_id_fk" FOREIGN KEY ("version_assignment_id") REFERENCES "public"."assignments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_submissions_v" ADD CONSTRAINT "_submissions_v_version_learner_id_learners_id_fk" FOREIGN KEY ("version_learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_submissions_v_rels" ADD CONSTRAINT "_submissions_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_submissions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_submissions_v_rels" ADD CONSTRAINT "_submissions_v_rels_protected_documents_fk" FOREIGN KEY ("protected_documents_id") REFERENCES "public"."protected_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_submissions_v_rels" ADD CONSTRAINT "_submissions_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_submissions_v_rels" ADD CONSTRAINT "_submissions_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "live_sessions" ADD CONSTRAINT "live_sessions_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "live_sessions" ADD CONSTRAINT "live_sessions_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "live_sessions" ADD CONSTRAINT "live_sessions_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "live_sessions" ADD CONSTRAINT "live_sessions_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "live_sessions_rels" ADD CONSTRAINT "live_sessions_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."live_sessions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "live_sessions_rels" ADD CONSTRAINT "live_sessions_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "live_sessions_rels" ADD CONSTRAINT "live_sessions_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_live_sessions_v" ADD CONSTRAINT "_live_sessions_v_parent_id_live_sessions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."live_sessions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v" ADD CONSTRAINT "_live_sessions_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v" ADD CONSTRAINT "_live_sessions_v_version_class_id_classes_id_fk" FOREIGN KEY ("version_class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v" ADD CONSTRAINT "_live_sessions_v_version_subject_id_subjects_id_fk" FOREIGN KEY ("version_subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v" ADD CONSTRAINT "_live_sessions_v_version_teacher_id_users_id_fk" FOREIGN KEY ("version_teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v_rels" ADD CONSTRAINT "_live_sessions_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_live_sessions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_live_sessions_v_rels" ADD CONSTRAINT "_live_sessions_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_live_sessions_v_rels" ADD CONSTRAINT "_live_sessions_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "live_attendance" ADD CONSTRAINT "live_attendance_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "live_attendance" ADD CONSTRAINT "live_attendance_session_id_live_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."live_sessions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "live_attendance" ADD CONSTRAINT "live_attendance_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "live_attendance_rels" ADD CONSTRAINT "live_attendance_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."live_attendance"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "live_attendance_rels" ADD CONSTRAINT "live_attendance_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "live_attendance_rels" ADD CONSTRAINT "live_attendance_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_live_attendance_v" ADD CONSTRAINT "_live_attendance_v_parent_id_live_attendance_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."live_attendance"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_attendance_v" ADD CONSTRAINT "_live_attendance_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_attendance_v" ADD CONSTRAINT "_live_attendance_v_version_session_id_live_sessions_id_fk" FOREIGN KEY ("version_session_id") REFERENCES "public"."live_sessions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_attendance_v" ADD CONSTRAINT "_live_attendance_v_version_learner_id_learners_id_fk" FOREIGN KEY ("version_learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_attendance_v_rels" ADD CONSTRAINT "_live_attendance_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_live_attendance_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_live_attendance_v_rels" ADD CONSTRAINT "_live_attendance_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_live_attendance_v_rels" ADD CONSTRAINT "_live_attendance_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_materials" ADD CONSTRAINT "lessons_materials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_chapters" ADD CONSTRAINT "lessons_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons" ADD CONSTRAINT "lessons_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons" ADD CONSTRAINT "lessons_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons" ADD CONSTRAINT "lessons_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons" ADD CONSTRAINT "lessons_reviewed_by_id_users_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_classes_fk" FOREIGN KEY ("classes_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_version_materials" ADD CONSTRAINT "_lessons_v_version_materials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_version_chapters" ADD CONSTRAINT "_lessons_v_version_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_parent_id_lessons_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_version_teacher_id_users_id_fk" FOREIGN KEY ("version_teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_version_subject_id_subjects_id_fk" FOREIGN KEY ("version_subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_version_reviewed_by_id_users_id_fk" FOREIGN KEY ("version_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_classes_fk" FOREIGN KEY ("classes_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lesson_progress_rels" ADD CONSTRAINT "lesson_progress_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."lesson_progress"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lesson_progress_rels" ADD CONSTRAINT "lesson_progress_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lesson_progress_rels" ADD CONSTRAINT "lesson_progress_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lesson_progress_v" ADD CONSTRAINT "_lesson_progress_v_parent_id_lesson_progress_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."lesson_progress"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lesson_progress_v" ADD CONSTRAINT "_lesson_progress_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lesson_progress_v" ADD CONSTRAINT "_lesson_progress_v_version_lesson_id_lessons_id_fk" FOREIGN KEY ("version_lesson_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lesson_progress_v" ADD CONSTRAINT "_lesson_progress_v_version_learner_id_learners_id_fk" FOREIGN KEY ("version_learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lesson_progress_v_rels" ADD CONSTRAINT "_lesson_progress_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_lesson_progress_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lesson_progress_v_rels" ADD CONSTRAINT "_lesson_progress_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lesson_progress_v_rels" ADD CONSTRAINT "_lesson_progress_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tests_questions_options" ADD CONSTRAINT "tests_questions_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tests_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tests_questions" ADD CONSTRAINT "tests_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tests" ADD CONSTRAINT "tests_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tests" ADD CONSTRAINT "tests_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tests" ADD CONSTRAINT "tests_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tests" ADD CONSTRAINT "tests_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tests_rels" ADD CONSTRAINT "tests_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tests_rels" ADD CONSTRAINT "tests_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tests_rels" ADD CONSTRAINT "tests_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tests_v_version_questions_options" ADD CONSTRAINT "_tests_v_version_questions_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tests_v_version_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tests_v_version_questions" ADD CONSTRAINT "_tests_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tests_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tests_v" ADD CONSTRAINT "_tests_v_parent_id_tests_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tests_v" ADD CONSTRAINT "_tests_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tests_v" ADD CONSTRAINT "_tests_v_version_class_id_classes_id_fk" FOREIGN KEY ("version_class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tests_v" ADD CONSTRAINT "_tests_v_version_subject_id_subjects_id_fk" FOREIGN KEY ("version_subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tests_v" ADD CONSTRAINT "_tests_v_version_teacher_id_users_id_fk" FOREIGN KEY ("version_teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tests_v_rels" ADD CONSTRAINT "_tests_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_tests_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tests_v_rels" ADD CONSTRAINT "_tests_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tests_v_rels" ADD CONSTRAINT "_tests_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "test_attempts_rels" ADD CONSTRAINT "test_attempts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."test_attempts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "test_attempts_rels" ADD CONSTRAINT "test_attempts_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "test_attempts_rels" ADD CONSTRAINT "test_attempts_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_test_attempts_v" ADD CONSTRAINT "_test_attempts_v_parent_id_test_attempts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."test_attempts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_test_attempts_v" ADD CONSTRAINT "_test_attempts_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_test_attempts_v" ADD CONSTRAINT "_test_attempts_v_version_test_id_tests_id_fk" FOREIGN KEY ("version_test_id") REFERENCES "public"."tests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_test_attempts_v" ADD CONSTRAINT "_test_attempts_v_version_learner_id_learners_id_fk" FOREIGN KEY ("version_learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_test_attempts_v_rels" ADD CONSTRAINT "_test_attempts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_test_attempts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_test_attempts_v_rels" ADD CONSTRAINT "_test_attempts_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_test_attempts_v_rels" ADD CONSTRAINT "_test_attempts_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "term_reports_subjects" ADD CONSTRAINT "term_reports_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."term_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "term_reports" ADD CONSTRAINT "term_reports_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "term_reports" ADD CONSTRAINT "term_reports_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "term_reports" ADD CONSTRAINT "term_reports_published_by_id_users_id_fk" FOREIGN KEY ("published_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "term_reports_rels" ADD CONSTRAINT "term_reports_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."term_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "term_reports_rels" ADD CONSTRAINT "term_reports_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "term_reports_rels" ADD CONSTRAINT "term_reports_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_term_reports_v_version_subjects" ADD CONSTRAINT "_term_reports_v_version_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_term_reports_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_term_reports_v" ADD CONSTRAINT "_term_reports_v_parent_id_term_reports_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."term_reports"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_term_reports_v" ADD CONSTRAINT "_term_reports_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_term_reports_v" ADD CONSTRAINT "_term_reports_v_version_learner_id_learners_id_fk" FOREIGN KEY ("version_learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_term_reports_v" ADD CONSTRAINT "_term_reports_v_version_published_by_id_users_id_fk" FOREIGN KEY ("version_published_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_term_reports_v_rels" ADD CONSTRAINT "_term_reports_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_term_reports_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_term_reports_v_rels" ADD CONSTRAINT "_term_reports_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_term_reports_v_rels" ADD CONSTRAINT "_term_reports_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_users_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notifications_rels" ADD CONSTRAINT "notifications_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications_rels" ADD CONSTRAINT "notifications_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications_rels" ADD CONSTRAINT "notifications_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notifications_v" ADD CONSTRAINT "_notifications_v_parent_id_notifications_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."notifications"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_notifications_v" ADD CONSTRAINT "_notifications_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_notifications_v" ADD CONSTRAINT "_notifications_v_version_recipient_id_users_id_fk" FOREIGN KEY ("version_recipient_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_notifications_v_rels" ADD CONSTRAINT "_notifications_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_notifications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notifications_v_rels" ADD CONSTRAINT "_notifications_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notifications_v_rels" ADD CONSTRAINT "_notifications_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "audit_logs_rels" ADD CONSTRAINT "audit_logs_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."audit_logs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "audit_logs_rels" ADD CONSTRAINT "audit_logs_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "audit_logs_rels" ADD CONSTRAINT "audit_logs_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_audit_logs_v" ADD CONSTRAINT "_audit_logs_v_parent_id_audit_logs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."audit_logs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_audit_logs_v" ADD CONSTRAINT "_audit_logs_v_version_school_id_schools_id_fk" FOREIGN KEY ("version_school_id") REFERENCES "public"."schools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_audit_logs_v" ADD CONSTRAINT "_audit_logs_v_version_actor_id_users_id_fk" FOREIGN KEY ("version_actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_audit_logs_v_rels" ADD CONSTRAINT "_audit_logs_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_audit_logs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_audit_logs_v_rels" ADD CONSTRAINT "_audit_logs_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_audit_logs_v_rels" ADD CONSTRAINT "_audit_logs_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_folders_fk" FOREIGN KEY ("folders_id") REFERENCES "public"."folders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_grades_fk" FOREIGN KEY ("grades_id") REFERENCES "public"."grades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_classes_fk" FOREIGN KEY ("classes_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_staff_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_learners_fk" FOREIGN KEY ("learners_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_admissions_fk" FOREIGN KEY ("admissions_id") REFERENCES "public"."admissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_attendance_fk" FOREIGN KEY ("attendance_id") REFERENCES "public"."attendance"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_assessments_fk" FOREIGN KEY ("assessments_id") REFERENCES "public"."assessments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_protected_documents_fk" FOREIGN KEY ("protected_documents_id") REFERENCES "public"."protected_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_contact_messages_fk" FOREIGN KEY ("contact_messages_id") REFERENCES "public"."contact_messages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_schools_fk" FOREIGN KEY ("schools_id") REFERENCES "public"."schools"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_teacher_assignments_fk" FOREIGN KEY ("teacher_assignments_id") REFERENCES "public"."teacher_assignments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_assignments_fk" FOREIGN KEY ("assignments_id") REFERENCES "public"."assignments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_submissions_fk" FOREIGN KEY ("submissions_id") REFERENCES "public"."submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_live_sessions_fk" FOREIGN KEY ("live_sessions_id") REFERENCES "public"."live_sessions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_live_attendance_fk" FOREIGN KEY ("live_attendance_id") REFERENCES "public"."live_attendance"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_lesson_progress_fk" FOREIGN KEY ("lesson_progress_id") REFERENCES "public"."lesson_progress"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tests_fk" FOREIGN KEY ("tests_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_test_attempts_fk" FOREIGN KEY ("test_attempts_id") REFERENCES "public"."test_attempts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_term_reports_fk" FOREIGN KEY ("term_reports_id") REFERENCES "public"."term_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_notifications_fk" FOREIGN KEY ("notifications_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_logs_fk" FOREIGN KEY ("audit_logs_id") REFERENCES "public"."audit_logs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_llm_instructions_rels" ADD CONSTRAINT "payload_llm_instructions_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_llm_instructions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_llm_instructions_rels" ADD CONSTRAINT "payload_llm_instructions_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_llm_instructions_rels" ADD CONSTRAINT "payload_llm_instructions_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "admins_email_idx" ON "admins" USING btree ("email");
  CREATE INDEX "admins_updated_at_idx" ON "admins" USING btree ("updated_at");
  CREATE INDEX "admins_created_at_idx" ON "admins" USING btree ("created_at");
  CREATE INDEX "admins_rels_order_idx" ON "admins_rels" USING btree ("order");
  CREATE INDEX "admins_rels_parent_idx" ON "admins_rels" USING btree ("parent_id");
  CREATE INDEX "admins_rels_path_idx" ON "admins_rels" USING btree ("path");
  CREATE INDEX "admins_rels_admins_id_idx" ON "admins_rels" USING btree ("admins_id");
  CREATE INDEX "admins_rels_users_id_idx" ON "admins_rels" USING btree ("users_id");
  CREATE INDEX "media__h_folders_idx" ON "media" USING btree ("_h_folders_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_original_original_filename_idx" ON "media" USING btree ("original_filename");
  CREATE INDEX "media_rels_order_idx" ON "media_rels" USING btree ("order");
  CREATE INDEX "media_rels_parent_idx" ON "media_rels" USING btree ("parent_id");
  CREATE INDEX "media_rels_path_idx" ON "media_rels" USING btree ("path");
  CREATE INDEX "media_rels_tags_id_idx" ON "media_rels" USING btree ("tags_id");
  CREATE INDEX "media_rels_admins_id_idx" ON "media_rels" USING btree ("admins_id");
  CREATE INDEX "media_rels_users_id_idx" ON "media_rels" USING btree ("users_id");
  CREATE INDEX "_media_v_parent_idx" ON "_media_v" USING btree ("parent_id");
  CREATE INDEX "_media_v_version_version__h_folders_idx" ON "_media_v" USING btree ("version__h_folders_id");
  CREATE INDEX "_media_v_version_version_updated_at_idx" ON "_media_v" USING btree ("version_updated_at");
  CREATE INDEX "_media_v_version_version_created_at_idx" ON "_media_v" USING btree ("version_created_at");
  CREATE INDEX "_media_v_version_version_filename_idx" ON "_media_v" USING btree ("version_filename");
  CREATE INDEX "_media_v_version_original_version_original_filename_idx" ON "_media_v" USING btree ("version_original_filename");
  CREATE INDEX "_media_v_created_at_idx" ON "_media_v" USING btree ("created_at");
  CREATE INDEX "_media_v_updated_at_idx" ON "_media_v" USING btree ("updated_at");
  CREATE INDEX "_media_v_rels_order_idx" ON "_media_v_rels" USING btree ("order");
  CREATE INDEX "_media_v_rels_parent_idx" ON "_media_v_rels" USING btree ("parent_id");
  CREATE INDEX "_media_v_rels_path_idx" ON "_media_v_rels" USING btree ("path");
  CREATE INDEX "_media_v_rels_tags_id_idx" ON "_media_v_rels" USING btree ("tags_id");
  CREATE INDEX "_media_v_rels_admins_id_idx" ON "_media_v_rels" USING btree ("admins_id");
  CREATE INDEX "_media_v_rels_users_id_idx" ON "_media_v_rels" USING btree ("users_id");
  CREATE INDEX "folders__h_folders_idx" ON "folders" USING btree ("_h_folders_id");
  CREATE INDEX "folders_updated_at_idx" ON "folders" USING btree ("updated_at");
  CREATE INDEX "folders_created_at_idx" ON "folders" USING btree ("created_at");
  CREATE INDEX "folders_rels_order_idx" ON "folders_rels" USING btree ("order");
  CREATE INDEX "folders_rels_parent_idx" ON "folders_rels" USING btree ("parent_id");
  CREATE INDEX "folders_rels_path_idx" ON "folders_rels" USING btree ("path");
  CREATE INDEX "folders_rels_admins_id_idx" ON "folders_rels" USING btree ("admins_id");
  CREATE INDEX "folders_rels_users_id_idx" ON "folders_rels" USING btree ("users_id");
  CREATE INDEX "_folders_v_parent_idx" ON "_folders_v" USING btree ("parent_id");
  CREATE INDEX "_folders_v_version_version__h_folders_idx" ON "_folders_v" USING btree ("version__h_folders_id");
  CREATE INDEX "_folders_v_version_version_updated_at_idx" ON "_folders_v" USING btree ("version_updated_at");
  CREATE INDEX "_folders_v_version_version_created_at_idx" ON "_folders_v" USING btree ("version_created_at");
  CREATE INDEX "_folders_v_created_at_idx" ON "_folders_v" USING btree ("created_at");
  CREATE INDEX "_folders_v_updated_at_idx" ON "_folders_v" USING btree ("updated_at");
  CREATE INDEX "_folders_v_rels_order_idx" ON "_folders_v_rels" USING btree ("order");
  CREATE INDEX "_folders_v_rels_parent_idx" ON "_folders_v_rels" USING btree ("parent_id");
  CREATE INDEX "_folders_v_rels_path_idx" ON "_folders_v_rels" USING btree ("path");
  CREATE INDEX "_folders_v_rels_admins_id_idx" ON "_folders_v_rels" USING btree ("admins_id");
  CREATE INDEX "_folders_v_rels_users_id_idx" ON "_folders_v_rels" USING btree ("users_id");
  CREATE INDEX "tags__h_tags_idx" ON "tags" USING btree ("_h_tags_id");
  CREATE INDEX "tags_updated_at_idx" ON "tags" USING btree ("updated_at");
  CREATE INDEX "tags_created_at_idx" ON "tags" USING btree ("created_at");
  CREATE INDEX "tags_rels_order_idx" ON "tags_rels" USING btree ("order");
  CREATE INDEX "tags_rels_parent_idx" ON "tags_rels" USING btree ("parent_id");
  CREATE INDEX "tags_rels_path_idx" ON "tags_rels" USING btree ("path");
  CREATE INDEX "tags_rels_admins_id_idx" ON "tags_rels" USING btree ("admins_id");
  CREATE INDEX "tags_rels_users_id_idx" ON "tags_rels" USING btree ("users_id");
  CREATE INDEX "_tags_v_parent_idx" ON "_tags_v" USING btree ("parent_id");
  CREATE INDEX "_tags_v_version_version__h_tags_idx" ON "_tags_v" USING btree ("version__h_tags_id");
  CREATE INDEX "_tags_v_version_version_updated_at_idx" ON "_tags_v" USING btree ("version_updated_at");
  CREATE INDEX "_tags_v_version_version_created_at_idx" ON "_tags_v" USING btree ("version_created_at");
  CREATE INDEX "_tags_v_created_at_idx" ON "_tags_v" USING btree ("created_at");
  CREATE INDEX "_tags_v_updated_at_idx" ON "_tags_v" USING btree ("updated_at");
  CREATE INDEX "_tags_v_rels_order_idx" ON "_tags_v_rels" USING btree ("order");
  CREATE INDEX "_tags_v_rels_parent_idx" ON "_tags_v_rels" USING btree ("parent_id");
  CREATE INDEX "_tags_v_rels_path_idx" ON "_tags_v_rels" USING btree ("path");
  CREATE INDEX "_tags_v_rels_admins_id_idx" ON "_tags_v_rels" USING btree ("admins_id");
  CREATE INDEX "_tags_v_rels_users_id_idx" ON "_tags_v_rels" USING btree ("users_id");
  CREATE INDEX "users_roles_order_idx" ON "users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "users_roles" USING btree ("parent_id");
  CREATE INDEX "users_school_idx" ON "users" USING btree ("school_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "users_rels_order_idx" ON "users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "users_rels" USING btree ("path");
  CREATE INDEX "users_rels_admins_id_idx" ON "users_rels" USING btree ("admins_id");
  CREATE INDEX "users_rels_users_id_idx" ON "users_rels" USING btree ("users_id");
  CREATE INDEX "_users_v_version_roles_order_idx" ON "_users_v_version_roles" USING btree ("order");
  CREATE INDEX "_users_v_version_roles_parent_idx" ON "_users_v_version_roles" USING btree ("parent_id");
  CREATE INDEX "_users_v_parent_idx" ON "_users_v" USING btree ("parent_id");
  CREATE INDEX "_users_v_version_version_school_idx" ON "_users_v" USING btree ("version_school_id");
  CREATE INDEX "_users_v_version_version_updated_at_idx" ON "_users_v" USING btree ("version_updated_at");
  CREATE INDEX "_users_v_version_version_created_at_idx" ON "_users_v" USING btree ("version_created_at");
  CREATE INDEX "_users_v_version_version_email_idx" ON "_users_v" USING btree ("version_email");
  CREATE INDEX "_users_v_created_at_idx" ON "_users_v" USING btree ("created_at");
  CREATE INDEX "_users_v_updated_at_idx" ON "_users_v" USING btree ("updated_at");
  CREATE INDEX "_users_v_rels_order_idx" ON "_users_v_rels" USING btree ("order");
  CREATE INDEX "_users_v_rels_parent_idx" ON "_users_v_rels" USING btree ("parent_id");
  CREATE INDEX "_users_v_rels_path_idx" ON "_users_v_rels" USING btree ("path");
  CREATE INDEX "_users_v_rels_admins_id_idx" ON "_users_v_rels" USING btree ("admins_id");
  CREATE INDEX "_users_v_rels_users_id_idx" ON "_users_v_rels" USING btree ("users_id");
  CREATE INDEX "grades_subjects_order_idx" ON "grades_subjects" USING btree ("_order");
  CREATE INDEX "grades_subjects_parent_id_idx" ON "grades_subjects" USING btree ("_parent_id");
  CREATE INDEX "grades__order_idx" ON "grades" USING btree ("_order");
  CREATE INDEX "grades_school_idx" ON "grades" USING btree ("school_id");
  CREATE UNIQUE INDEX "grades_slug_idx" ON "grades" USING btree ("slug");
  CREATE INDEX "grades_updated_at_idx" ON "grades" USING btree ("updated_at");
  CREATE INDEX "grades_created_at_idx" ON "grades" USING btree ("created_at");
  CREATE INDEX "grades_rels_order_idx" ON "grades_rels" USING btree ("order");
  CREATE INDEX "grades_rels_parent_idx" ON "grades_rels" USING btree ("parent_id");
  CREATE INDEX "grades_rels_path_idx" ON "grades_rels" USING btree ("path");
  CREATE INDEX "grades_rels_admins_id_idx" ON "grades_rels" USING btree ("admins_id");
  CREATE INDEX "grades_rels_users_id_idx" ON "grades_rels" USING btree ("users_id");
  CREATE INDEX "_grades_v_version_subjects_order_idx" ON "_grades_v_version_subjects" USING btree ("_order");
  CREATE INDEX "_grades_v_version_subjects_parent_id_idx" ON "_grades_v_version_subjects" USING btree ("_parent_id");
  CREATE INDEX "_grades_v_parent_idx" ON "_grades_v" USING btree ("parent_id");
  CREATE INDEX "_grades_v_version_version__order_idx" ON "_grades_v" USING btree ("version__order");
  CREATE INDEX "_grades_v_version_version_school_idx" ON "_grades_v" USING btree ("version_school_id");
  CREATE INDEX "_grades_v_version_version_slug_idx" ON "_grades_v" USING btree ("version_slug");
  CREATE INDEX "_grades_v_version_version_updated_at_idx" ON "_grades_v" USING btree ("version_updated_at");
  CREATE INDEX "_grades_v_version_version_created_at_idx" ON "_grades_v" USING btree ("version_created_at");
  CREATE INDEX "_grades_v_created_at_idx" ON "_grades_v" USING btree ("created_at");
  CREATE INDEX "_grades_v_updated_at_idx" ON "_grades_v" USING btree ("updated_at");
  CREATE INDEX "_grades_v_rels_order_idx" ON "_grades_v_rels" USING btree ("order");
  CREATE INDEX "_grades_v_rels_parent_idx" ON "_grades_v_rels" USING btree ("parent_id");
  CREATE INDEX "_grades_v_rels_path_idx" ON "_grades_v_rels" USING btree ("path");
  CREATE INDEX "_grades_v_rels_admins_id_idx" ON "_grades_v_rels" USING btree ("admins_id");
  CREATE INDEX "_grades_v_rels_users_id_idx" ON "_grades_v_rels" USING btree ("users_id");
  CREATE INDEX "classes_subjects_order_idx" ON "classes_subjects" USING btree ("_order");
  CREATE INDEX "classes_subjects_parent_id_idx" ON "classes_subjects" USING btree ("_parent_id");
  CREATE INDEX "classes_announcements_order_idx" ON "classes_announcements" USING btree ("_order");
  CREATE INDEX "classes_announcements_parent_id_idx" ON "classes_announcements" USING btree ("_parent_id");
  CREATE INDEX "classes_homework_order_idx" ON "classes_homework" USING btree ("_order");
  CREATE INDEX "classes_homework_parent_id_idx" ON "classes_homework" USING btree ("_parent_id");
  CREATE INDEX "classes_school_idx" ON "classes" USING btree ("school_id");
  CREATE UNIQUE INDEX "classes_slug_idx" ON "classes" USING btree ("slug");
  CREATE INDEX "classes_grade_idx" ON "classes" USING btree ("grade_id");
  CREATE INDEX "classes_class_teacher_idx" ON "classes" USING btree ("class_teacher_id");
  CREATE INDEX "classes_updated_at_idx" ON "classes" USING btree ("updated_at");
  CREATE INDEX "classes_created_at_idx" ON "classes" USING btree ("created_at");
  CREATE INDEX "classes_rels_order_idx" ON "classes_rels" USING btree ("order");
  CREATE INDEX "classes_rels_parent_idx" ON "classes_rels" USING btree ("parent_id");
  CREATE INDEX "classes_rels_path_idx" ON "classes_rels" USING btree ("path");
  CREATE INDEX "classes_rels_admins_id_idx" ON "classes_rels" USING btree ("admins_id");
  CREATE INDEX "classes_rels_users_id_idx" ON "classes_rels" USING btree ("users_id");
  CREATE INDEX "_classes_v_version_subjects_order_idx" ON "_classes_v_version_subjects" USING btree ("_order");
  CREATE INDEX "_classes_v_version_subjects_parent_id_idx" ON "_classes_v_version_subjects" USING btree ("_parent_id");
  CREATE INDEX "_classes_v_version_announcements_order_idx" ON "_classes_v_version_announcements" USING btree ("_order");
  CREATE INDEX "_classes_v_version_announcements_parent_id_idx" ON "_classes_v_version_announcements" USING btree ("_parent_id");
  CREATE INDEX "_classes_v_version_homework_order_idx" ON "_classes_v_version_homework" USING btree ("_order");
  CREATE INDEX "_classes_v_version_homework_parent_id_idx" ON "_classes_v_version_homework" USING btree ("_parent_id");
  CREATE INDEX "_classes_v_parent_idx" ON "_classes_v" USING btree ("parent_id");
  CREATE INDEX "_classes_v_version_version_school_idx" ON "_classes_v" USING btree ("version_school_id");
  CREATE INDEX "_classes_v_version_version_slug_idx" ON "_classes_v" USING btree ("version_slug");
  CREATE INDEX "_classes_v_version_version_grade_idx" ON "_classes_v" USING btree ("version_grade_id");
  CREATE INDEX "_classes_v_version_version_class_teacher_idx" ON "_classes_v" USING btree ("version_class_teacher_id");
  CREATE INDEX "_classes_v_version_version_updated_at_idx" ON "_classes_v" USING btree ("version_updated_at");
  CREATE INDEX "_classes_v_version_version_created_at_idx" ON "_classes_v" USING btree ("version_created_at");
  CREATE INDEX "_classes_v_created_at_idx" ON "_classes_v" USING btree ("created_at");
  CREATE INDEX "_classes_v_updated_at_idx" ON "_classes_v" USING btree ("updated_at");
  CREATE INDEX "_classes_v_rels_order_idx" ON "_classes_v_rels" USING btree ("order");
  CREATE INDEX "_classes_v_rels_parent_idx" ON "_classes_v_rels" USING btree ("parent_id");
  CREATE INDEX "_classes_v_rels_path_idx" ON "_classes_v_rels" USING btree ("path");
  CREATE INDEX "_classes_v_rels_admins_id_idx" ON "_classes_v_rels" USING btree ("admins_id");
  CREATE INDEX "_classes_v_rels_users_id_idx" ON "_classes_v_rels" USING btree ("users_id");
  CREATE INDEX "staff_qualifications_order_idx" ON "staff_qualifications" USING btree ("_order");
  CREATE INDEX "staff_qualifications_parent_id_idx" ON "staff_qualifications" USING btree ("_parent_id");
  CREATE INDEX "staff_subjects_order_idx" ON "staff_subjects" USING btree ("_order");
  CREATE INDEX "staff_subjects_parent_id_idx" ON "staff_subjects" USING btree ("_parent_id");
  CREATE INDEX "staff__order_idx" ON "staff" USING btree ("_order");
  CREATE INDEX "staff_school_idx" ON "staff" USING btree ("school_id");
  CREATE INDEX "staff_user_idx" ON "staff" USING btree ("user_id");
  CREATE UNIQUE INDEX "staff_slug_idx" ON "staff" USING btree ("slug");
  CREATE INDEX "staff_photo_idx" ON "staff" USING btree ("photo_id");
  CREATE INDEX "staff_updated_at_idx" ON "staff" USING btree ("updated_at");
  CREATE INDEX "staff_created_at_idx" ON "staff" USING btree ("created_at");
  CREATE INDEX "staff_rels_order_idx" ON "staff_rels" USING btree ("order");
  CREATE INDEX "staff_rels_parent_idx" ON "staff_rels" USING btree ("parent_id");
  CREATE INDEX "staff_rels_path_idx" ON "staff_rels" USING btree ("path");
  CREATE INDEX "staff_rels_admins_id_idx" ON "staff_rels" USING btree ("admins_id");
  CREATE INDEX "staff_rels_users_id_idx" ON "staff_rels" USING btree ("users_id");
  CREATE INDEX "_staff_v_version_qualifications_order_idx" ON "_staff_v_version_qualifications" USING btree ("_order");
  CREATE INDEX "_staff_v_version_qualifications_parent_id_idx" ON "_staff_v_version_qualifications" USING btree ("_parent_id");
  CREATE INDEX "_staff_v_version_subjects_order_idx" ON "_staff_v_version_subjects" USING btree ("_order");
  CREATE INDEX "_staff_v_version_subjects_parent_id_idx" ON "_staff_v_version_subjects" USING btree ("_parent_id");
  CREATE INDEX "_staff_v_parent_idx" ON "_staff_v" USING btree ("parent_id");
  CREATE INDEX "_staff_v_version_version__order_idx" ON "_staff_v" USING btree ("version__order");
  CREATE INDEX "_staff_v_version_version_school_idx" ON "_staff_v" USING btree ("version_school_id");
  CREATE INDEX "_staff_v_version_version_user_idx" ON "_staff_v" USING btree ("version_user_id");
  CREATE INDEX "_staff_v_version_version_slug_idx" ON "_staff_v" USING btree ("version_slug");
  CREATE INDEX "_staff_v_version_version_photo_idx" ON "_staff_v" USING btree ("version_photo_id");
  CREATE INDEX "_staff_v_version_version_updated_at_idx" ON "_staff_v" USING btree ("version_updated_at");
  CREATE INDEX "_staff_v_version_version_created_at_idx" ON "_staff_v" USING btree ("version_created_at");
  CREATE INDEX "_staff_v_created_at_idx" ON "_staff_v" USING btree ("created_at");
  CREATE INDEX "_staff_v_updated_at_idx" ON "_staff_v" USING btree ("updated_at");
  CREATE INDEX "_staff_v_rels_order_idx" ON "_staff_v_rels" USING btree ("order");
  CREATE INDEX "_staff_v_rels_parent_idx" ON "_staff_v_rels" USING btree ("parent_id");
  CREATE INDEX "_staff_v_rels_path_idx" ON "_staff_v_rels" USING btree ("path");
  CREATE INDEX "_staff_v_rels_admins_id_idx" ON "_staff_v_rels" USING btree ("admins_id");
  CREATE INDEX "_staff_v_rels_users_id_idx" ON "_staff_v_rels" USING btree ("users_id");
  CREATE INDEX "learners_guardian_emails_order_idx" ON "learners_guardian_emails" USING btree ("_order");
  CREATE INDEX "learners_guardian_emails_parent_id_idx" ON "learners_guardian_emails" USING btree ("_parent_id");
  CREATE INDEX "learners_school_idx" ON "learners" USING btree ("school_id");
  CREATE UNIQUE INDEX "learners_admission_number_idx" ON "learners" USING btree ("admission_number");
  CREATE INDEX "learners_grade_idx" ON "learners" USING btree ("grade_id");
  CREATE INDEX "learners_class_idx" ON "learners" USING btree ("class_id");
  CREATE INDEX "learners_user_idx" ON "learners" USING btree ("user_id");
  CREATE INDEX "learners_updated_at_idx" ON "learners" USING btree ("updated_at");
  CREATE INDEX "learners_created_at_idx" ON "learners" USING btree ("created_at");
  CREATE INDEX "learners_rels_order_idx" ON "learners_rels" USING btree ("order");
  CREATE INDEX "learners_rels_parent_idx" ON "learners_rels" USING btree ("parent_id");
  CREATE INDEX "learners_rels_path_idx" ON "learners_rels" USING btree ("path");
  CREATE INDEX "learners_rels_users_id_idx" ON "learners_rels" USING btree ("users_id");
  CREATE INDEX "learners_rels_protected_documents_id_idx" ON "learners_rels" USING btree ("protected_documents_id");
  CREATE INDEX "learners_rels_admins_id_idx" ON "learners_rels" USING btree ("admins_id");
  CREATE INDEX "_learners_v_version_guardian_emails_order_idx" ON "_learners_v_version_guardian_emails" USING btree ("_order");
  CREATE INDEX "_learners_v_version_guardian_emails_parent_id_idx" ON "_learners_v_version_guardian_emails" USING btree ("_parent_id");
  CREATE INDEX "_learners_v_parent_idx" ON "_learners_v" USING btree ("parent_id");
  CREATE INDEX "_learners_v_version_version_school_idx" ON "_learners_v" USING btree ("version_school_id");
  CREATE INDEX "_learners_v_version_version_admission_number_idx" ON "_learners_v" USING btree ("version_admission_number");
  CREATE INDEX "_learners_v_version_version_grade_idx" ON "_learners_v" USING btree ("version_grade_id");
  CREATE INDEX "_learners_v_version_version_class_idx" ON "_learners_v" USING btree ("version_class_id");
  CREATE INDEX "_learners_v_version_version_user_idx" ON "_learners_v" USING btree ("version_user_id");
  CREATE INDEX "_learners_v_version_version_updated_at_idx" ON "_learners_v" USING btree ("version_updated_at");
  CREATE INDEX "_learners_v_version_version_created_at_idx" ON "_learners_v" USING btree ("version_created_at");
  CREATE INDEX "_learners_v_created_at_idx" ON "_learners_v" USING btree ("created_at");
  CREATE INDEX "_learners_v_updated_at_idx" ON "_learners_v" USING btree ("updated_at");
  CREATE INDEX "_learners_v_rels_order_idx" ON "_learners_v_rels" USING btree ("order");
  CREATE INDEX "_learners_v_rels_parent_idx" ON "_learners_v_rels" USING btree ("parent_id");
  CREATE INDEX "_learners_v_rels_path_idx" ON "_learners_v_rels" USING btree ("path");
  CREATE INDEX "_learners_v_rels_users_id_idx" ON "_learners_v_rels" USING btree ("users_id");
  CREATE INDEX "_learners_v_rels_protected_documents_id_idx" ON "_learners_v_rels" USING btree ("protected_documents_id");
  CREATE INDEX "_learners_v_rels_admins_id_idx" ON "_learners_v_rels" USING btree ("admins_id");
  CREATE INDEX "admissions_school_idx" ON "admissions" USING btree ("school_id");
  CREATE UNIQUE INDEX "admissions_reference_idx" ON "admissions" USING btree ("reference");
  CREATE INDEX "admissions_grade_applying_for_idx" ON "admissions" USING btree ("grade_applying_for_id");
  CREATE INDEX "admissions_updated_at_idx" ON "admissions" USING btree ("updated_at");
  CREATE INDEX "admissions_created_at_idx" ON "admissions" USING btree ("created_at");
  CREATE INDEX "admissions_rels_order_idx" ON "admissions_rels" USING btree ("order");
  CREATE INDEX "admissions_rels_parent_idx" ON "admissions_rels" USING btree ("parent_id");
  CREATE INDEX "admissions_rels_path_idx" ON "admissions_rels" USING btree ("path");
  CREATE INDEX "admissions_rels_admins_id_idx" ON "admissions_rels" USING btree ("admins_id");
  CREATE INDEX "admissions_rels_users_id_idx" ON "admissions_rels" USING btree ("users_id");
  CREATE INDEX "_admissions_v_parent_idx" ON "_admissions_v" USING btree ("parent_id");
  CREATE INDEX "_admissions_v_version_version_school_idx" ON "_admissions_v" USING btree ("version_school_id");
  CREATE INDEX "_admissions_v_version_version_reference_idx" ON "_admissions_v" USING btree ("version_reference");
  CREATE INDEX "_admissions_v_version_version_grade_applying_for_idx" ON "_admissions_v" USING btree ("version_grade_applying_for_id");
  CREATE INDEX "_admissions_v_version_version_updated_at_idx" ON "_admissions_v" USING btree ("version_updated_at");
  CREATE INDEX "_admissions_v_version_version_created_at_idx" ON "_admissions_v" USING btree ("version_created_at");
  CREATE INDEX "_admissions_v_created_at_idx" ON "_admissions_v" USING btree ("created_at");
  CREATE INDEX "_admissions_v_updated_at_idx" ON "_admissions_v" USING btree ("updated_at");
  CREATE INDEX "_admissions_v_rels_order_idx" ON "_admissions_v_rels" USING btree ("order");
  CREATE INDEX "_admissions_v_rels_parent_idx" ON "_admissions_v_rels" USING btree ("parent_id");
  CREATE INDEX "_admissions_v_rels_path_idx" ON "_admissions_v_rels" USING btree ("path");
  CREATE INDEX "_admissions_v_rels_admins_id_idx" ON "_admissions_v_rels" USING btree ("admins_id");
  CREATE INDEX "_admissions_v_rels_users_id_idx" ON "_admissions_v_rels" USING btree ("users_id");
  CREATE INDEX "events_school_idx" ON "events" USING btree ("school_id");
  CREATE UNIQUE INDEX "events_slug_idx" ON "events" USING btree ("slug");
  CREATE INDEX "events_updated_at_idx" ON "events" USING btree ("updated_at");
  CREATE INDEX "events_created_at_idx" ON "events" USING btree ("created_at");
  CREATE INDEX "events_rels_order_idx" ON "events_rels" USING btree ("order");
  CREATE INDEX "events_rels_parent_idx" ON "events_rels" USING btree ("parent_id");
  CREATE INDEX "events_rels_path_idx" ON "events_rels" USING btree ("path");
  CREATE INDEX "events_rels_admins_id_idx" ON "events_rels" USING btree ("admins_id");
  CREATE INDEX "events_rels_users_id_idx" ON "events_rels" USING btree ("users_id");
  CREATE INDEX "_events_v_parent_idx" ON "_events_v" USING btree ("parent_id");
  CREATE INDEX "_events_v_version_version_school_idx" ON "_events_v" USING btree ("version_school_id");
  CREATE INDEX "_events_v_version_version_slug_idx" ON "_events_v" USING btree ("version_slug");
  CREATE INDEX "_events_v_version_version_updated_at_idx" ON "_events_v" USING btree ("version_updated_at");
  CREATE INDEX "_events_v_version_version_created_at_idx" ON "_events_v" USING btree ("version_created_at");
  CREATE INDEX "_events_v_created_at_idx" ON "_events_v" USING btree ("created_at");
  CREATE INDEX "_events_v_updated_at_idx" ON "_events_v" USING btree ("updated_at");
  CREATE INDEX "_events_v_rels_order_idx" ON "_events_v_rels" USING btree ("order");
  CREATE INDEX "_events_v_rels_parent_idx" ON "_events_v_rels" USING btree ("parent_id");
  CREATE INDEX "_events_v_rels_path_idx" ON "_events_v_rels" USING btree ("path");
  CREATE INDEX "_events_v_rels_admins_id_idx" ON "_events_v_rels" USING btree ("admins_id");
  CREATE INDEX "_events_v_rels_users_id_idx" ON "_events_v_rels" USING btree ("users_id");
  CREATE UNIQUE INDEX "news_slug_idx" ON "news" USING btree ("slug");
  CREATE INDEX "news_featured_image_idx" ON "news" USING btree ("featured_image_id");
  CREATE INDEX "news_updated_at_idx" ON "news" USING btree ("updated_at");
  CREATE INDEX "news_created_at_idx" ON "news" USING btree ("created_at");
  CREATE INDEX "news__status_idx" ON "news" USING btree ("_status");
  CREATE INDEX "news_rels_order_idx" ON "news_rels" USING btree ("order");
  CREATE INDEX "news_rels_parent_idx" ON "news_rels" USING btree ("parent_id");
  CREATE INDEX "news_rels_path_idx" ON "news_rels" USING btree ("path");
  CREATE INDEX "news_rels_admins_id_idx" ON "news_rels" USING btree ("admins_id");
  CREATE INDEX "news_rels_users_id_idx" ON "news_rels" USING btree ("users_id");
  CREATE INDEX "_news_v_parent_idx" ON "_news_v" USING btree ("parent_id");
  CREATE INDEX "_news_v_version_version_slug_idx" ON "_news_v" USING btree ("version_slug");
  CREATE INDEX "_news_v_version_version_featured_image_idx" ON "_news_v" USING btree ("version_featured_image_id");
  CREATE INDEX "_news_v_version_version_updated_at_idx" ON "_news_v" USING btree ("version_updated_at");
  CREATE INDEX "_news_v_version_version_created_at_idx" ON "_news_v" USING btree ("version_created_at");
  CREATE INDEX "_news_v_version_version__status_idx" ON "_news_v" USING btree ("version__status");
  CREATE INDEX "_news_v_created_at_idx" ON "_news_v" USING btree ("created_at");
  CREATE INDEX "_news_v_updated_at_idx" ON "_news_v" USING btree ("updated_at");
  CREATE INDEX "_news_v_published_locale_idx" ON "_news_v" USING btree ("published_locale");
  CREATE INDEX "_news_v_latest_idx" ON "_news_v" USING btree ("latest");
  CREATE INDEX "_news_v_rels_order_idx" ON "_news_v_rels" USING btree ("order");
  CREATE INDEX "_news_v_rels_parent_idx" ON "_news_v_rels" USING btree ("parent_id");
  CREATE INDEX "_news_v_rels_path_idx" ON "_news_v_rels" USING btree ("path");
  CREATE INDEX "_news_v_rels_admins_id_idx" ON "_news_v_rels" USING btree ("admins_id");
  CREATE INDEX "_news_v_rels_users_id_idx" ON "_news_v_rels" USING btree ("users_id");
  CREATE INDEX "attendance_school_idx" ON "attendance" USING btree ("school_id");
  CREATE INDEX "attendance_date_idx" ON "attendance" USING btree ("date");
  CREATE INDEX "attendance_learner_idx" ON "attendance" USING btree ("learner_id");
  CREATE INDEX "attendance_class_idx" ON "attendance" USING btree ("class_id");
  CREATE INDEX "attendance_captured_by_idx" ON "attendance" USING btree ("captured_by_id");
  CREATE INDEX "attendance_updated_at_idx" ON "attendance" USING btree ("updated_at");
  CREATE INDEX "attendance_created_at_idx" ON "attendance" USING btree ("created_at");
  CREATE INDEX "attendance_rels_order_idx" ON "attendance_rels" USING btree ("order");
  CREATE INDEX "attendance_rels_parent_idx" ON "attendance_rels" USING btree ("parent_id");
  CREATE INDEX "attendance_rels_path_idx" ON "attendance_rels" USING btree ("path");
  CREATE INDEX "attendance_rels_admins_id_idx" ON "attendance_rels" USING btree ("admins_id");
  CREATE INDEX "attendance_rels_users_id_idx" ON "attendance_rels" USING btree ("users_id");
  CREATE INDEX "_attendance_v_parent_idx" ON "_attendance_v" USING btree ("parent_id");
  CREATE INDEX "_attendance_v_version_version_school_idx" ON "_attendance_v" USING btree ("version_school_id");
  CREATE INDEX "_attendance_v_version_version_date_idx" ON "_attendance_v" USING btree ("version_date");
  CREATE INDEX "_attendance_v_version_version_learner_idx" ON "_attendance_v" USING btree ("version_learner_id");
  CREATE INDEX "_attendance_v_version_version_class_idx" ON "_attendance_v" USING btree ("version_class_id");
  CREATE INDEX "_attendance_v_version_version_captured_by_idx" ON "_attendance_v" USING btree ("version_captured_by_id");
  CREATE INDEX "_attendance_v_version_version_updated_at_idx" ON "_attendance_v" USING btree ("version_updated_at");
  CREATE INDEX "_attendance_v_version_version_created_at_idx" ON "_attendance_v" USING btree ("version_created_at");
  CREATE INDEX "_attendance_v_created_at_idx" ON "_attendance_v" USING btree ("created_at");
  CREATE INDEX "_attendance_v_updated_at_idx" ON "_attendance_v" USING btree ("updated_at");
  CREATE INDEX "_attendance_v_rels_order_idx" ON "_attendance_v_rels" USING btree ("order");
  CREATE INDEX "_attendance_v_rels_parent_idx" ON "_attendance_v_rels" USING btree ("parent_id");
  CREATE INDEX "_attendance_v_rels_path_idx" ON "_attendance_v_rels" USING btree ("path");
  CREATE INDEX "_attendance_v_rels_admins_id_idx" ON "_attendance_v_rels" USING btree ("admins_id");
  CREATE INDEX "_attendance_v_rels_users_id_idx" ON "_attendance_v_rels" USING btree ("users_id");
  CREATE INDEX "assessments_school_idx" ON "assessments" USING btree ("school_id");
  CREATE INDEX "assessments_learner_idx" ON "assessments" USING btree ("learner_id");
  CREATE INDEX "assessments_test_idx" ON "assessments" USING btree ("test_id");
  CREATE INDEX "assessments_updated_at_idx" ON "assessments" USING btree ("updated_at");
  CREATE INDEX "assessments_created_at_idx" ON "assessments" USING btree ("created_at");
  CREATE INDEX "assessments_rels_order_idx" ON "assessments_rels" USING btree ("order");
  CREATE INDEX "assessments_rels_parent_idx" ON "assessments_rels" USING btree ("parent_id");
  CREATE INDEX "assessments_rels_path_idx" ON "assessments_rels" USING btree ("path");
  CREATE INDEX "assessments_rels_admins_id_idx" ON "assessments_rels" USING btree ("admins_id");
  CREATE INDEX "assessments_rels_users_id_idx" ON "assessments_rels" USING btree ("users_id");
  CREATE INDEX "_assessments_v_parent_idx" ON "_assessments_v" USING btree ("parent_id");
  CREATE INDEX "_assessments_v_version_version_school_idx" ON "_assessments_v" USING btree ("version_school_id");
  CREATE INDEX "_assessments_v_version_version_learner_idx" ON "_assessments_v" USING btree ("version_learner_id");
  CREATE INDEX "_assessments_v_version_version_test_idx" ON "_assessments_v" USING btree ("version_test_id");
  CREATE INDEX "_assessments_v_version_version_updated_at_idx" ON "_assessments_v" USING btree ("version_updated_at");
  CREATE INDEX "_assessments_v_version_version_created_at_idx" ON "_assessments_v" USING btree ("version_created_at");
  CREATE INDEX "_assessments_v_created_at_idx" ON "_assessments_v" USING btree ("created_at");
  CREATE INDEX "_assessments_v_updated_at_idx" ON "_assessments_v" USING btree ("updated_at");
  CREATE INDEX "_assessments_v_rels_order_idx" ON "_assessments_v_rels" USING btree ("order");
  CREATE INDEX "_assessments_v_rels_parent_idx" ON "_assessments_v_rels" USING btree ("parent_id");
  CREATE INDEX "_assessments_v_rels_path_idx" ON "_assessments_v_rels" USING btree ("path");
  CREATE INDEX "_assessments_v_rels_admins_id_idx" ON "_assessments_v_rels" USING btree ("admins_id");
  CREATE INDEX "_assessments_v_rels_users_id_idx" ON "_assessments_v_rels" USING btree ("users_id");
  CREATE INDEX "protected_documents_school_idx" ON "protected_documents" USING btree ("school_id");
  CREATE INDEX "protected_documents_owner_idx" ON "protected_documents" USING btree ("owner_id");
  CREATE INDEX "protected_documents_updated_at_idx" ON "protected_documents" USING btree ("updated_at");
  CREATE INDEX "protected_documents_created_at_idx" ON "protected_documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "protected_documents_filename_idx" ON "protected_documents" USING btree ("filename");
  CREATE INDEX "protected_documents_original_original_filename_idx" ON "protected_documents" USING btree ("original_filename");
  CREATE INDEX "protected_documents_rels_order_idx" ON "protected_documents_rels" USING btree ("order");
  CREATE INDEX "protected_documents_rels_parent_idx" ON "protected_documents_rels" USING btree ("parent_id");
  CREATE INDEX "protected_documents_rels_path_idx" ON "protected_documents_rels" USING btree ("path");
  CREATE INDEX "protected_documents_rels_admins_id_idx" ON "protected_documents_rels" USING btree ("admins_id");
  CREATE INDEX "protected_documents_rels_users_id_idx" ON "protected_documents_rels" USING btree ("users_id");
  CREATE INDEX "_protected_documents_v_parent_idx" ON "_protected_documents_v" USING btree ("parent_id");
  CREATE INDEX "_protected_documents_v_version_version_school_idx" ON "_protected_documents_v" USING btree ("version_school_id");
  CREATE INDEX "_protected_documents_v_version_version_owner_idx" ON "_protected_documents_v" USING btree ("version_owner_id");
  CREATE INDEX "_protected_documents_v_version_version_updated_at_idx" ON "_protected_documents_v" USING btree ("version_updated_at");
  CREATE INDEX "_protected_documents_v_version_version_created_at_idx" ON "_protected_documents_v" USING btree ("version_created_at");
  CREATE INDEX "_protected_documents_v_version_version_filename_idx" ON "_protected_documents_v" USING btree ("version_filename");
  CREATE INDEX "_protected_documents_v_version_original_version_original_idx" ON "_protected_documents_v" USING btree ("version_original_filename");
  CREATE INDEX "_protected_documents_v_created_at_idx" ON "_protected_documents_v" USING btree ("created_at");
  CREATE INDEX "_protected_documents_v_updated_at_idx" ON "_protected_documents_v" USING btree ("updated_at");
  CREATE INDEX "_protected_documents_v_rels_order_idx" ON "_protected_documents_v_rels" USING btree ("order");
  CREATE INDEX "_protected_documents_v_rels_parent_idx" ON "_protected_documents_v_rels" USING btree ("parent_id");
  CREATE INDEX "_protected_documents_v_rels_path_idx" ON "_protected_documents_v_rels" USING btree ("path");
  CREATE INDEX "_protected_documents_v_rels_admins_id_idx" ON "_protected_documents_v_rels" USING btree ("admins_id");
  CREATE INDEX "_protected_documents_v_rels_users_id_idx" ON "_protected_documents_v_rels" USING btree ("users_id");
  CREATE INDEX "contact_messages_school_idx" ON "contact_messages" USING btree ("school_id");
  CREATE UNIQUE INDEX "contact_messages_reference_idx" ON "contact_messages" USING btree ("reference");
  CREATE INDEX "contact_messages_updated_at_idx" ON "contact_messages" USING btree ("updated_at");
  CREATE INDEX "contact_messages_created_at_idx" ON "contact_messages" USING btree ("created_at");
  CREATE INDEX "contact_messages_rels_order_idx" ON "contact_messages_rels" USING btree ("order");
  CREATE INDEX "contact_messages_rels_parent_idx" ON "contact_messages_rels" USING btree ("parent_id");
  CREATE INDEX "contact_messages_rels_path_idx" ON "contact_messages_rels" USING btree ("path");
  CREATE INDEX "contact_messages_rels_admins_id_idx" ON "contact_messages_rels" USING btree ("admins_id");
  CREATE INDEX "contact_messages_rels_users_id_idx" ON "contact_messages_rels" USING btree ("users_id");
  CREATE INDEX "_contact_messages_v_parent_idx" ON "_contact_messages_v" USING btree ("parent_id");
  CREATE INDEX "_contact_messages_v_version_version_school_idx" ON "_contact_messages_v" USING btree ("version_school_id");
  CREATE INDEX "_contact_messages_v_version_version_reference_idx" ON "_contact_messages_v" USING btree ("version_reference");
  CREATE INDEX "_contact_messages_v_version_version_updated_at_idx" ON "_contact_messages_v" USING btree ("version_updated_at");
  CREATE INDEX "_contact_messages_v_version_version_created_at_idx" ON "_contact_messages_v" USING btree ("version_created_at");
  CREATE INDEX "_contact_messages_v_created_at_idx" ON "_contact_messages_v" USING btree ("created_at");
  CREATE INDEX "_contact_messages_v_updated_at_idx" ON "_contact_messages_v" USING btree ("updated_at");
  CREATE INDEX "_contact_messages_v_rels_order_idx" ON "_contact_messages_v_rels" USING btree ("order");
  CREATE INDEX "_contact_messages_v_rels_parent_idx" ON "_contact_messages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_contact_messages_v_rels_path_idx" ON "_contact_messages_v_rels" USING btree ("path");
  CREATE INDEX "_contact_messages_v_rels_admins_id_idx" ON "_contact_messages_v_rels" USING btree ("admins_id");
  CREATE INDEX "_contact_messages_v_rels_users_id_idx" ON "_contact_messages_v_rels" USING btree ("users_id");
  CREATE UNIQUE INDEX "schools_slug_idx" ON "schools" USING btree ("slug");
  CREATE INDEX "schools_emis_number_idx" ON "schools" USING btree ("emis_number");
  CREATE INDEX "schools_updated_at_idx" ON "schools" USING btree ("updated_at");
  CREATE INDEX "schools_created_at_idx" ON "schools" USING btree ("created_at");
  CREATE INDEX "schools_rels_order_idx" ON "schools_rels" USING btree ("order");
  CREATE INDEX "schools_rels_parent_idx" ON "schools_rels" USING btree ("parent_id");
  CREATE INDEX "schools_rels_path_idx" ON "schools_rels" USING btree ("path");
  CREATE INDEX "schools_rels_admins_id_idx" ON "schools_rels" USING btree ("admins_id");
  CREATE INDEX "schools_rels_users_id_idx" ON "schools_rels" USING btree ("users_id");
  CREATE INDEX "_schools_v_parent_idx" ON "_schools_v" USING btree ("parent_id");
  CREATE INDEX "_schools_v_version_version_slug_idx" ON "_schools_v" USING btree ("version_slug");
  CREATE INDEX "_schools_v_version_version_emis_number_idx" ON "_schools_v" USING btree ("version_emis_number");
  CREATE INDEX "_schools_v_version_version_updated_at_idx" ON "_schools_v" USING btree ("version_updated_at");
  CREATE INDEX "_schools_v_version_version_created_at_idx" ON "_schools_v" USING btree ("version_created_at");
  CREATE INDEX "_schools_v_created_at_idx" ON "_schools_v" USING btree ("created_at");
  CREATE INDEX "_schools_v_updated_at_idx" ON "_schools_v" USING btree ("updated_at");
  CREATE INDEX "_schools_v_rels_order_idx" ON "_schools_v_rels" USING btree ("order");
  CREATE INDEX "_schools_v_rels_parent_idx" ON "_schools_v_rels" USING btree ("parent_id");
  CREATE INDEX "_schools_v_rels_path_idx" ON "_schools_v_rels" USING btree ("path");
  CREATE INDEX "_schools_v_rels_admins_id_idx" ON "_schools_v_rels" USING btree ("admins_id");
  CREATE INDEX "_schools_v_rels_users_id_idx" ON "_schools_v_rels" USING btree ("users_id");
  CREATE INDEX "subjects_school_idx" ON "subjects" USING btree ("school_id");
  CREATE INDEX "subjects_updated_at_idx" ON "subjects" USING btree ("updated_at");
  CREATE INDEX "subjects_created_at_idx" ON "subjects" USING btree ("created_at");
  CREATE INDEX "subjects_rels_order_idx" ON "subjects_rels" USING btree ("order");
  CREATE INDEX "subjects_rels_parent_idx" ON "subjects_rels" USING btree ("parent_id");
  CREATE INDEX "subjects_rels_path_idx" ON "subjects_rels" USING btree ("path");
  CREATE INDEX "subjects_rels_grades_id_idx" ON "subjects_rels" USING btree ("grades_id");
  CREATE INDEX "subjects_rels_admins_id_idx" ON "subjects_rels" USING btree ("admins_id");
  CREATE INDEX "subjects_rels_users_id_idx" ON "subjects_rels" USING btree ("users_id");
  CREATE INDEX "_subjects_v_parent_idx" ON "_subjects_v" USING btree ("parent_id");
  CREATE INDEX "_subjects_v_version_version_school_idx" ON "_subjects_v" USING btree ("version_school_id");
  CREATE INDEX "_subjects_v_version_version_updated_at_idx" ON "_subjects_v" USING btree ("version_updated_at");
  CREATE INDEX "_subjects_v_version_version_created_at_idx" ON "_subjects_v" USING btree ("version_created_at");
  CREATE INDEX "_subjects_v_created_at_idx" ON "_subjects_v" USING btree ("created_at");
  CREATE INDEX "_subjects_v_updated_at_idx" ON "_subjects_v" USING btree ("updated_at");
  CREATE INDEX "_subjects_v_rels_order_idx" ON "_subjects_v_rels" USING btree ("order");
  CREATE INDEX "_subjects_v_rels_parent_idx" ON "_subjects_v_rels" USING btree ("parent_id");
  CREATE INDEX "_subjects_v_rels_path_idx" ON "_subjects_v_rels" USING btree ("path");
  CREATE INDEX "_subjects_v_rels_grades_id_idx" ON "_subjects_v_rels" USING btree ("grades_id");
  CREATE INDEX "_subjects_v_rels_admins_id_idx" ON "_subjects_v_rels" USING btree ("admins_id");
  CREATE INDEX "_subjects_v_rels_users_id_idx" ON "_subjects_v_rels" USING btree ("users_id");
  CREATE INDEX "teacher_assignments_school_idx" ON "teacher_assignments" USING btree ("school_id");
  CREATE INDEX "teacher_assignments_teacher_idx" ON "teacher_assignments" USING btree ("teacher_id");
  CREATE INDEX "teacher_assignments_class_idx" ON "teacher_assignments" USING btree ("class_id");
  CREATE INDEX "teacher_assignments_subject_idx" ON "teacher_assignments" USING btree ("subject_id");
  CREATE INDEX "teacher_assignments_updated_at_idx" ON "teacher_assignments" USING btree ("updated_at");
  CREATE INDEX "teacher_assignments_created_at_idx" ON "teacher_assignments" USING btree ("created_at");
  CREATE INDEX "teacher_assignments_rels_order_idx" ON "teacher_assignments_rels" USING btree ("order");
  CREATE INDEX "teacher_assignments_rels_parent_idx" ON "teacher_assignments_rels" USING btree ("parent_id");
  CREATE INDEX "teacher_assignments_rels_path_idx" ON "teacher_assignments_rels" USING btree ("path");
  CREATE INDEX "teacher_assignments_rels_admins_id_idx" ON "teacher_assignments_rels" USING btree ("admins_id");
  CREATE INDEX "teacher_assignments_rels_users_id_idx" ON "teacher_assignments_rels" USING btree ("users_id");
  CREATE INDEX "_teacher_assignments_v_parent_idx" ON "_teacher_assignments_v" USING btree ("parent_id");
  CREATE INDEX "_teacher_assignments_v_version_version_school_idx" ON "_teacher_assignments_v" USING btree ("version_school_id");
  CREATE INDEX "_teacher_assignments_v_version_version_teacher_idx" ON "_teacher_assignments_v" USING btree ("version_teacher_id");
  CREATE INDEX "_teacher_assignments_v_version_version_class_idx" ON "_teacher_assignments_v" USING btree ("version_class_id");
  CREATE INDEX "_teacher_assignments_v_version_version_subject_idx" ON "_teacher_assignments_v" USING btree ("version_subject_id");
  CREATE INDEX "_teacher_assignments_v_version_version_updated_at_idx" ON "_teacher_assignments_v" USING btree ("version_updated_at");
  CREATE INDEX "_teacher_assignments_v_version_version_created_at_idx" ON "_teacher_assignments_v" USING btree ("version_created_at");
  CREATE INDEX "_teacher_assignments_v_created_at_idx" ON "_teacher_assignments_v" USING btree ("created_at");
  CREATE INDEX "_teacher_assignments_v_updated_at_idx" ON "_teacher_assignments_v" USING btree ("updated_at");
  CREATE INDEX "_teacher_assignments_v_rels_order_idx" ON "_teacher_assignments_v_rels" USING btree ("order");
  CREATE INDEX "_teacher_assignments_v_rels_parent_idx" ON "_teacher_assignments_v_rels" USING btree ("parent_id");
  CREATE INDEX "_teacher_assignments_v_rels_path_idx" ON "_teacher_assignments_v_rels" USING btree ("path");
  CREATE INDEX "_teacher_assignments_v_rels_admins_id_idx" ON "_teacher_assignments_v_rels" USING btree ("admins_id");
  CREATE INDEX "_teacher_assignments_v_rels_users_id_idx" ON "_teacher_assignments_v_rels" USING btree ("users_id");
  CREATE INDEX "assignments_school_idx" ON "assignments" USING btree ("school_id");
  CREATE INDEX "assignments_class_idx" ON "assignments" USING btree ("class_id");
  CREATE INDEX "assignments_subject_idx" ON "assignments" USING btree ("subject_id");
  CREATE INDEX "assignments_teacher_idx" ON "assignments" USING btree ("teacher_id");
  CREATE INDEX "assignments_status_idx" ON "assignments" USING btree ("status");
  CREATE INDEX "assignments_updated_at_idx" ON "assignments" USING btree ("updated_at");
  CREATE INDEX "assignments_created_at_idx" ON "assignments" USING btree ("created_at");
  CREATE INDEX "assignments_rels_order_idx" ON "assignments_rels" USING btree ("order");
  CREATE INDEX "assignments_rels_parent_idx" ON "assignments_rels" USING btree ("parent_id");
  CREATE INDEX "assignments_rels_path_idx" ON "assignments_rels" USING btree ("path");
  CREATE INDEX "assignments_rels_protected_documents_id_idx" ON "assignments_rels" USING btree ("protected_documents_id");
  CREATE INDEX "assignments_rels_admins_id_idx" ON "assignments_rels" USING btree ("admins_id");
  CREATE INDEX "assignments_rels_users_id_idx" ON "assignments_rels" USING btree ("users_id");
  CREATE INDEX "_assignments_v_parent_idx" ON "_assignments_v" USING btree ("parent_id");
  CREATE INDEX "_assignments_v_version_version_school_idx" ON "_assignments_v" USING btree ("version_school_id");
  CREATE INDEX "_assignments_v_version_version_class_idx" ON "_assignments_v" USING btree ("version_class_id");
  CREATE INDEX "_assignments_v_version_version_subject_idx" ON "_assignments_v" USING btree ("version_subject_id");
  CREATE INDEX "_assignments_v_version_version_teacher_idx" ON "_assignments_v" USING btree ("version_teacher_id");
  CREATE INDEX "_assignments_v_version_version_status_idx" ON "_assignments_v" USING btree ("version_status");
  CREATE INDEX "_assignments_v_version_version_updated_at_idx" ON "_assignments_v" USING btree ("version_updated_at");
  CREATE INDEX "_assignments_v_version_version_created_at_idx" ON "_assignments_v" USING btree ("version_created_at");
  CREATE INDEX "_assignments_v_created_at_idx" ON "_assignments_v" USING btree ("created_at");
  CREATE INDEX "_assignments_v_updated_at_idx" ON "_assignments_v" USING btree ("updated_at");
  CREATE INDEX "_assignments_v_rels_order_idx" ON "_assignments_v_rels" USING btree ("order");
  CREATE INDEX "_assignments_v_rels_parent_idx" ON "_assignments_v_rels" USING btree ("parent_id");
  CREATE INDEX "_assignments_v_rels_path_idx" ON "_assignments_v_rels" USING btree ("path");
  CREATE INDEX "_assignments_v_rels_protected_documents_id_idx" ON "_assignments_v_rels" USING btree ("protected_documents_id");
  CREATE INDEX "_assignments_v_rels_admins_id_idx" ON "_assignments_v_rels" USING btree ("admins_id");
  CREATE INDEX "_assignments_v_rels_users_id_idx" ON "_assignments_v_rels" USING btree ("users_id");
  CREATE INDEX "submissions_school_idx" ON "submissions" USING btree ("school_id");
  CREATE INDEX "submissions_assignment_idx" ON "submissions" USING btree ("assignment_id");
  CREATE INDEX "submissions_learner_idx" ON "submissions" USING btree ("learner_id");
  CREATE INDEX "submissions_status_idx" ON "submissions" USING btree ("status");
  CREATE INDEX "submissions_updated_at_idx" ON "submissions" USING btree ("updated_at");
  CREATE INDEX "submissions_created_at_idx" ON "submissions" USING btree ("created_at");
  CREATE INDEX "submissions_rels_order_idx" ON "submissions_rels" USING btree ("order");
  CREATE INDEX "submissions_rels_parent_idx" ON "submissions_rels" USING btree ("parent_id");
  CREATE INDEX "submissions_rels_path_idx" ON "submissions_rels" USING btree ("path");
  CREATE INDEX "submissions_rels_protected_documents_id_idx" ON "submissions_rels" USING btree ("protected_documents_id");
  CREATE INDEX "submissions_rels_admins_id_idx" ON "submissions_rels" USING btree ("admins_id");
  CREATE INDEX "submissions_rels_users_id_idx" ON "submissions_rels" USING btree ("users_id");
  CREATE INDEX "_submissions_v_parent_idx" ON "_submissions_v" USING btree ("parent_id");
  CREATE INDEX "_submissions_v_version_version_school_idx" ON "_submissions_v" USING btree ("version_school_id");
  CREATE INDEX "_submissions_v_version_version_assignment_idx" ON "_submissions_v" USING btree ("version_assignment_id");
  CREATE INDEX "_submissions_v_version_version_learner_idx" ON "_submissions_v" USING btree ("version_learner_id");
  CREATE INDEX "_submissions_v_version_version_status_idx" ON "_submissions_v" USING btree ("version_status");
  CREATE INDEX "_submissions_v_version_version_updated_at_idx" ON "_submissions_v" USING btree ("version_updated_at");
  CREATE INDEX "_submissions_v_version_version_created_at_idx" ON "_submissions_v" USING btree ("version_created_at");
  CREATE INDEX "_submissions_v_created_at_idx" ON "_submissions_v" USING btree ("created_at");
  CREATE INDEX "_submissions_v_updated_at_idx" ON "_submissions_v" USING btree ("updated_at");
  CREATE INDEX "_submissions_v_rels_order_idx" ON "_submissions_v_rels" USING btree ("order");
  CREATE INDEX "_submissions_v_rels_parent_idx" ON "_submissions_v_rels" USING btree ("parent_id");
  CREATE INDEX "_submissions_v_rels_path_idx" ON "_submissions_v_rels" USING btree ("path");
  CREATE INDEX "_submissions_v_rels_protected_documents_id_idx" ON "_submissions_v_rels" USING btree ("protected_documents_id");
  CREATE INDEX "_submissions_v_rels_admins_id_idx" ON "_submissions_v_rels" USING btree ("admins_id");
  CREATE INDEX "_submissions_v_rels_users_id_idx" ON "_submissions_v_rels" USING btree ("users_id");
  CREATE INDEX "live_sessions_school_idx" ON "live_sessions" USING btree ("school_id");
  CREATE INDEX "live_sessions_class_idx" ON "live_sessions" USING btree ("class_id");
  CREATE INDEX "live_sessions_subject_idx" ON "live_sessions" USING btree ("subject_id");
  CREATE INDEX "live_sessions_teacher_idx" ON "live_sessions" USING btree ("teacher_id");
  CREATE INDEX "live_sessions_scheduled_at_idx" ON "live_sessions" USING btree ("scheduled_at");
  CREATE INDEX "live_sessions_status_idx" ON "live_sessions" USING btree ("status");
  CREATE UNIQUE INDEX "live_sessions_room_name_idx" ON "live_sessions" USING btree ("room_name");
  CREATE INDEX "live_sessions_updated_at_idx" ON "live_sessions" USING btree ("updated_at");
  CREATE INDEX "live_sessions_created_at_idx" ON "live_sessions" USING btree ("created_at");
  CREATE INDEX "live_sessions_rels_order_idx" ON "live_sessions_rels" USING btree ("order");
  CREATE INDEX "live_sessions_rels_parent_idx" ON "live_sessions_rels" USING btree ("parent_id");
  CREATE INDEX "live_sessions_rels_path_idx" ON "live_sessions_rels" USING btree ("path");
  CREATE INDEX "live_sessions_rels_admins_id_idx" ON "live_sessions_rels" USING btree ("admins_id");
  CREATE INDEX "live_sessions_rels_users_id_idx" ON "live_sessions_rels" USING btree ("users_id");
  CREATE INDEX "_live_sessions_v_parent_idx" ON "_live_sessions_v" USING btree ("parent_id");
  CREATE INDEX "_live_sessions_v_version_version_school_idx" ON "_live_sessions_v" USING btree ("version_school_id");
  CREATE INDEX "_live_sessions_v_version_version_class_idx" ON "_live_sessions_v" USING btree ("version_class_id");
  CREATE INDEX "_live_sessions_v_version_version_subject_idx" ON "_live_sessions_v" USING btree ("version_subject_id");
  CREATE INDEX "_live_sessions_v_version_version_teacher_idx" ON "_live_sessions_v" USING btree ("version_teacher_id");
  CREATE INDEX "_live_sessions_v_version_version_scheduled_at_idx" ON "_live_sessions_v" USING btree ("version_scheduled_at");
  CREATE INDEX "_live_sessions_v_version_version_status_idx" ON "_live_sessions_v" USING btree ("version_status");
  CREATE INDEX "_live_sessions_v_version_version_room_name_idx" ON "_live_sessions_v" USING btree ("version_room_name");
  CREATE INDEX "_live_sessions_v_version_version_updated_at_idx" ON "_live_sessions_v" USING btree ("version_updated_at");
  CREATE INDEX "_live_sessions_v_version_version_created_at_idx" ON "_live_sessions_v" USING btree ("version_created_at");
  CREATE INDEX "_live_sessions_v_created_at_idx" ON "_live_sessions_v" USING btree ("created_at");
  CREATE INDEX "_live_sessions_v_updated_at_idx" ON "_live_sessions_v" USING btree ("updated_at");
  CREATE INDEX "_live_sessions_v_rels_order_idx" ON "_live_sessions_v_rels" USING btree ("order");
  CREATE INDEX "_live_sessions_v_rels_parent_idx" ON "_live_sessions_v_rels" USING btree ("parent_id");
  CREATE INDEX "_live_sessions_v_rels_path_idx" ON "_live_sessions_v_rels" USING btree ("path");
  CREATE INDEX "_live_sessions_v_rels_admins_id_idx" ON "_live_sessions_v_rels" USING btree ("admins_id");
  CREATE INDEX "_live_sessions_v_rels_users_id_idx" ON "_live_sessions_v_rels" USING btree ("users_id");
  CREATE INDEX "live_attendance_school_idx" ON "live_attendance" USING btree ("school_id");
  CREATE INDEX "live_attendance_session_idx" ON "live_attendance" USING btree ("session_id");
  CREATE INDEX "live_attendance_learner_idx" ON "live_attendance" USING btree ("learner_id");
  CREATE INDEX "live_attendance_updated_at_idx" ON "live_attendance" USING btree ("updated_at");
  CREATE INDEX "live_attendance_created_at_idx" ON "live_attendance" USING btree ("created_at");
  CREATE INDEX "live_attendance_rels_order_idx" ON "live_attendance_rels" USING btree ("order");
  CREATE INDEX "live_attendance_rels_parent_idx" ON "live_attendance_rels" USING btree ("parent_id");
  CREATE INDEX "live_attendance_rels_path_idx" ON "live_attendance_rels" USING btree ("path");
  CREATE INDEX "live_attendance_rels_admins_id_idx" ON "live_attendance_rels" USING btree ("admins_id");
  CREATE INDEX "live_attendance_rels_users_id_idx" ON "live_attendance_rels" USING btree ("users_id");
  CREATE INDEX "_live_attendance_v_parent_idx" ON "_live_attendance_v" USING btree ("parent_id");
  CREATE INDEX "_live_attendance_v_version_version_school_idx" ON "_live_attendance_v" USING btree ("version_school_id");
  CREATE INDEX "_live_attendance_v_version_version_session_idx" ON "_live_attendance_v" USING btree ("version_session_id");
  CREATE INDEX "_live_attendance_v_version_version_learner_idx" ON "_live_attendance_v" USING btree ("version_learner_id");
  CREATE INDEX "_live_attendance_v_version_version_updated_at_idx" ON "_live_attendance_v" USING btree ("version_updated_at");
  CREATE INDEX "_live_attendance_v_version_version_created_at_idx" ON "_live_attendance_v" USING btree ("version_created_at");
  CREATE INDEX "_live_attendance_v_created_at_idx" ON "_live_attendance_v" USING btree ("created_at");
  CREATE INDEX "_live_attendance_v_updated_at_idx" ON "_live_attendance_v" USING btree ("updated_at");
  CREATE INDEX "_live_attendance_v_rels_order_idx" ON "_live_attendance_v_rels" USING btree ("order");
  CREATE INDEX "_live_attendance_v_rels_parent_idx" ON "_live_attendance_v_rels" USING btree ("parent_id");
  CREATE INDEX "_live_attendance_v_rels_path_idx" ON "_live_attendance_v_rels" USING btree ("path");
  CREATE INDEX "_live_attendance_v_rels_admins_id_idx" ON "_live_attendance_v_rels" USING btree ("admins_id");
  CREATE INDEX "_live_attendance_v_rels_users_id_idx" ON "_live_attendance_v_rels" USING btree ("users_id");
  CREATE INDEX "lessons_materials_order_idx" ON "lessons_materials" USING btree ("_order");
  CREATE INDEX "lessons_materials_parent_id_idx" ON "lessons_materials" USING btree ("_parent_id");
  CREATE INDEX "lessons_chapters_order_idx" ON "lessons_chapters" USING btree ("_order");
  CREATE INDEX "lessons_chapters_parent_id_idx" ON "lessons_chapters" USING btree ("_parent_id");
  CREATE INDEX "lessons_school_idx" ON "lessons" USING btree ("school_id");
  CREATE INDEX "lessons_teacher_idx" ON "lessons" USING btree ("teacher_id");
  CREATE INDEX "lessons_subject_idx" ON "lessons" USING btree ("subject_id");
  CREATE INDEX "lessons_status_idx" ON "lessons" USING btree ("status");
  CREATE INDEX "lessons_approval_status_idx" ON "lessons" USING btree ("approval_status");
  CREATE INDEX "lessons_reviewed_by_idx" ON "lessons" USING btree ("reviewed_by_id");
  CREATE INDEX "lessons_publish_status_idx" ON "lessons" USING btree ("publish_status");
  CREATE INDEX "lessons_publish_at_idx" ON "lessons" USING btree ("publish_at");
  CREATE INDEX "lessons_updated_at_idx" ON "lessons" USING btree ("updated_at");
  CREATE INDEX "lessons_created_at_idx" ON "lessons" USING btree ("created_at");
  CREATE INDEX "lessons_rels_order_idx" ON "lessons_rels" USING btree ("order");
  CREATE INDEX "lessons_rels_parent_idx" ON "lessons_rels" USING btree ("parent_id");
  CREATE INDEX "lessons_rels_path_idx" ON "lessons_rels" USING btree ("path");
  CREATE INDEX "lessons_rels_classes_id_idx" ON "lessons_rels" USING btree ("classes_id");
  CREATE INDEX "lessons_rels_admins_id_idx" ON "lessons_rels" USING btree ("admins_id");
  CREATE INDEX "lessons_rels_users_id_idx" ON "lessons_rels" USING btree ("users_id");
  CREATE INDEX "_lessons_v_version_materials_order_idx" ON "_lessons_v_version_materials" USING btree ("_order");
  CREATE INDEX "_lessons_v_version_materials_parent_id_idx" ON "_lessons_v_version_materials" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_version_chapters_order_idx" ON "_lessons_v_version_chapters" USING btree ("_order");
  CREATE INDEX "_lessons_v_version_chapters_parent_id_idx" ON "_lessons_v_version_chapters" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_parent_idx" ON "_lessons_v" USING btree ("parent_id");
  CREATE INDEX "_lessons_v_version_version_school_idx" ON "_lessons_v" USING btree ("version_school_id");
  CREATE INDEX "_lessons_v_version_version_teacher_idx" ON "_lessons_v" USING btree ("version_teacher_id");
  CREATE INDEX "_lessons_v_version_version_subject_idx" ON "_lessons_v" USING btree ("version_subject_id");
  CREATE INDEX "_lessons_v_version_version_status_idx" ON "_lessons_v" USING btree ("version_status");
  CREATE INDEX "_lessons_v_version_version_approval_status_idx" ON "_lessons_v" USING btree ("version_approval_status");
  CREATE INDEX "_lessons_v_version_version_reviewed_by_idx" ON "_lessons_v" USING btree ("version_reviewed_by_id");
  CREATE INDEX "_lessons_v_version_version_publish_status_idx" ON "_lessons_v" USING btree ("version_publish_status");
  CREATE INDEX "_lessons_v_version_version_publish_at_idx" ON "_lessons_v" USING btree ("version_publish_at");
  CREATE INDEX "_lessons_v_version_version_updated_at_idx" ON "_lessons_v" USING btree ("version_updated_at");
  CREATE INDEX "_lessons_v_version_version_created_at_idx" ON "_lessons_v" USING btree ("version_created_at");
  CREATE INDEX "_lessons_v_created_at_idx" ON "_lessons_v" USING btree ("created_at");
  CREATE INDEX "_lessons_v_updated_at_idx" ON "_lessons_v" USING btree ("updated_at");
  CREATE INDEX "_lessons_v_rels_order_idx" ON "_lessons_v_rels" USING btree ("order");
  CREATE INDEX "_lessons_v_rels_parent_idx" ON "_lessons_v_rels" USING btree ("parent_id");
  CREATE INDEX "_lessons_v_rels_path_idx" ON "_lessons_v_rels" USING btree ("path");
  CREATE INDEX "_lessons_v_rels_classes_id_idx" ON "_lessons_v_rels" USING btree ("classes_id");
  CREATE INDEX "_lessons_v_rels_admins_id_idx" ON "_lessons_v_rels" USING btree ("admins_id");
  CREATE INDEX "_lessons_v_rels_users_id_idx" ON "_lessons_v_rels" USING btree ("users_id");
  CREATE INDEX "lesson_progress_school_idx" ON "lesson_progress" USING btree ("school_id");
  CREATE INDEX "lesson_progress_lesson_idx" ON "lesson_progress" USING btree ("lesson_id");
  CREATE INDEX "lesson_progress_learner_idx" ON "lesson_progress" USING btree ("learner_id");
  CREATE INDEX "lesson_progress_updated_at_idx" ON "lesson_progress" USING btree ("updated_at");
  CREATE INDEX "lesson_progress_created_at_idx" ON "lesson_progress" USING btree ("created_at");
  CREATE INDEX "lesson_progress_rels_order_idx" ON "lesson_progress_rels" USING btree ("order");
  CREATE INDEX "lesson_progress_rels_parent_idx" ON "lesson_progress_rels" USING btree ("parent_id");
  CREATE INDEX "lesson_progress_rels_path_idx" ON "lesson_progress_rels" USING btree ("path");
  CREATE INDEX "lesson_progress_rels_admins_id_idx" ON "lesson_progress_rels" USING btree ("admins_id");
  CREATE INDEX "lesson_progress_rels_users_id_idx" ON "lesson_progress_rels" USING btree ("users_id");
  CREATE INDEX "_lesson_progress_v_parent_idx" ON "_lesson_progress_v" USING btree ("parent_id");
  CREATE INDEX "_lesson_progress_v_version_version_school_idx" ON "_lesson_progress_v" USING btree ("version_school_id");
  CREATE INDEX "_lesson_progress_v_version_version_lesson_idx" ON "_lesson_progress_v" USING btree ("version_lesson_id");
  CREATE INDEX "_lesson_progress_v_version_version_learner_idx" ON "_lesson_progress_v" USING btree ("version_learner_id");
  CREATE INDEX "_lesson_progress_v_version_version_updated_at_idx" ON "_lesson_progress_v" USING btree ("version_updated_at");
  CREATE INDEX "_lesson_progress_v_version_version_created_at_idx" ON "_lesson_progress_v" USING btree ("version_created_at");
  CREATE INDEX "_lesson_progress_v_created_at_idx" ON "_lesson_progress_v" USING btree ("created_at");
  CREATE INDEX "_lesson_progress_v_updated_at_idx" ON "_lesson_progress_v" USING btree ("updated_at");
  CREATE INDEX "_lesson_progress_v_rels_order_idx" ON "_lesson_progress_v_rels" USING btree ("order");
  CREATE INDEX "_lesson_progress_v_rels_parent_idx" ON "_lesson_progress_v_rels" USING btree ("parent_id");
  CREATE INDEX "_lesson_progress_v_rels_path_idx" ON "_lesson_progress_v_rels" USING btree ("path");
  CREATE INDEX "_lesson_progress_v_rels_admins_id_idx" ON "_lesson_progress_v_rels" USING btree ("admins_id");
  CREATE INDEX "_lesson_progress_v_rels_users_id_idx" ON "_lesson_progress_v_rels" USING btree ("users_id");
  CREATE INDEX "tests_questions_options_order_idx" ON "tests_questions_options" USING btree ("_order");
  CREATE INDEX "tests_questions_options_parent_id_idx" ON "tests_questions_options" USING btree ("_parent_id");
  CREATE INDEX "tests_questions_order_idx" ON "tests_questions" USING btree ("_order");
  CREATE INDEX "tests_questions_parent_id_idx" ON "tests_questions" USING btree ("_parent_id");
  CREATE INDEX "tests_school_idx" ON "tests" USING btree ("school_id");
  CREATE INDEX "tests_class_idx" ON "tests" USING btree ("class_id");
  CREATE INDEX "tests_subject_idx" ON "tests" USING btree ("subject_id");
  CREATE INDEX "tests_teacher_idx" ON "tests" USING btree ("teacher_id");
  CREATE INDEX "tests_status_idx" ON "tests" USING btree ("status");
  CREATE INDEX "tests_updated_at_idx" ON "tests" USING btree ("updated_at");
  CREATE INDEX "tests_created_at_idx" ON "tests" USING btree ("created_at");
  CREATE INDEX "tests_rels_order_idx" ON "tests_rels" USING btree ("order");
  CREATE INDEX "tests_rels_parent_idx" ON "tests_rels" USING btree ("parent_id");
  CREATE INDEX "tests_rels_path_idx" ON "tests_rels" USING btree ("path");
  CREATE INDEX "tests_rels_admins_id_idx" ON "tests_rels" USING btree ("admins_id");
  CREATE INDEX "tests_rels_users_id_idx" ON "tests_rels" USING btree ("users_id");
  CREATE INDEX "_tests_v_version_questions_options_order_idx" ON "_tests_v_version_questions_options" USING btree ("_order");
  CREATE INDEX "_tests_v_version_questions_options_parent_id_idx" ON "_tests_v_version_questions_options" USING btree ("_parent_id");
  CREATE INDEX "_tests_v_version_questions_order_idx" ON "_tests_v_version_questions" USING btree ("_order");
  CREATE INDEX "_tests_v_version_questions_parent_id_idx" ON "_tests_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_tests_v_parent_idx" ON "_tests_v" USING btree ("parent_id");
  CREATE INDEX "_tests_v_version_version_school_idx" ON "_tests_v" USING btree ("version_school_id");
  CREATE INDEX "_tests_v_version_version_class_idx" ON "_tests_v" USING btree ("version_class_id");
  CREATE INDEX "_tests_v_version_version_subject_idx" ON "_tests_v" USING btree ("version_subject_id");
  CREATE INDEX "_tests_v_version_version_teacher_idx" ON "_tests_v" USING btree ("version_teacher_id");
  CREATE INDEX "_tests_v_version_version_status_idx" ON "_tests_v" USING btree ("version_status");
  CREATE INDEX "_tests_v_version_version_updated_at_idx" ON "_tests_v" USING btree ("version_updated_at");
  CREATE INDEX "_tests_v_version_version_created_at_idx" ON "_tests_v" USING btree ("version_created_at");
  CREATE INDEX "_tests_v_created_at_idx" ON "_tests_v" USING btree ("created_at");
  CREATE INDEX "_tests_v_updated_at_idx" ON "_tests_v" USING btree ("updated_at");
  CREATE INDEX "_tests_v_rels_order_idx" ON "_tests_v_rels" USING btree ("order");
  CREATE INDEX "_tests_v_rels_parent_idx" ON "_tests_v_rels" USING btree ("parent_id");
  CREATE INDEX "_tests_v_rels_path_idx" ON "_tests_v_rels" USING btree ("path");
  CREATE INDEX "_tests_v_rels_admins_id_idx" ON "_tests_v_rels" USING btree ("admins_id");
  CREATE INDEX "_tests_v_rels_users_id_idx" ON "_tests_v_rels" USING btree ("users_id");
  CREATE INDEX "test_attempts_school_idx" ON "test_attempts" USING btree ("school_id");
  CREATE INDEX "test_attempts_test_idx" ON "test_attempts" USING btree ("test_id");
  CREATE INDEX "test_attempts_learner_idx" ON "test_attempts" USING btree ("learner_id");
  CREATE INDEX "test_attempts_status_idx" ON "test_attempts" USING btree ("status");
  CREATE INDEX "test_attempts_updated_at_idx" ON "test_attempts" USING btree ("updated_at");
  CREATE INDEX "test_attempts_created_at_idx" ON "test_attempts" USING btree ("created_at");
  CREATE INDEX "test_attempts_rels_order_idx" ON "test_attempts_rels" USING btree ("order");
  CREATE INDEX "test_attempts_rels_parent_idx" ON "test_attempts_rels" USING btree ("parent_id");
  CREATE INDEX "test_attempts_rels_path_idx" ON "test_attempts_rels" USING btree ("path");
  CREATE INDEX "test_attempts_rels_admins_id_idx" ON "test_attempts_rels" USING btree ("admins_id");
  CREATE INDEX "test_attempts_rels_users_id_idx" ON "test_attempts_rels" USING btree ("users_id");
  CREATE INDEX "_test_attempts_v_parent_idx" ON "_test_attempts_v" USING btree ("parent_id");
  CREATE INDEX "_test_attempts_v_version_version_school_idx" ON "_test_attempts_v" USING btree ("version_school_id");
  CREATE INDEX "_test_attempts_v_version_version_test_idx" ON "_test_attempts_v" USING btree ("version_test_id");
  CREATE INDEX "_test_attempts_v_version_version_learner_idx" ON "_test_attempts_v" USING btree ("version_learner_id");
  CREATE INDEX "_test_attempts_v_version_version_status_idx" ON "_test_attempts_v" USING btree ("version_status");
  CREATE INDEX "_test_attempts_v_version_version_updated_at_idx" ON "_test_attempts_v" USING btree ("version_updated_at");
  CREATE INDEX "_test_attempts_v_version_version_created_at_idx" ON "_test_attempts_v" USING btree ("version_created_at");
  CREATE INDEX "_test_attempts_v_created_at_idx" ON "_test_attempts_v" USING btree ("created_at");
  CREATE INDEX "_test_attempts_v_updated_at_idx" ON "_test_attempts_v" USING btree ("updated_at");
  CREATE INDEX "_test_attempts_v_rels_order_idx" ON "_test_attempts_v_rels" USING btree ("order");
  CREATE INDEX "_test_attempts_v_rels_parent_idx" ON "_test_attempts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_test_attempts_v_rels_path_idx" ON "_test_attempts_v_rels" USING btree ("path");
  CREATE INDEX "_test_attempts_v_rels_admins_id_idx" ON "_test_attempts_v_rels" USING btree ("admins_id");
  CREATE INDEX "_test_attempts_v_rels_users_id_idx" ON "_test_attempts_v_rels" USING btree ("users_id");
  CREATE INDEX "term_reports_subjects_order_idx" ON "term_reports_subjects" USING btree ("_order");
  CREATE INDEX "term_reports_subjects_parent_id_idx" ON "term_reports_subjects" USING btree ("_parent_id");
  CREATE INDEX "term_reports_school_idx" ON "term_reports" USING btree ("school_id");
  CREATE INDEX "term_reports_learner_idx" ON "term_reports" USING btree ("learner_id");
  CREATE INDEX "term_reports_status_idx" ON "term_reports" USING btree ("status");
  CREATE INDEX "term_reports_published_by_idx" ON "term_reports" USING btree ("published_by_id");
  CREATE INDEX "term_reports_updated_at_idx" ON "term_reports" USING btree ("updated_at");
  CREATE INDEX "term_reports_created_at_idx" ON "term_reports" USING btree ("created_at");
  CREATE INDEX "term_reports_rels_order_idx" ON "term_reports_rels" USING btree ("order");
  CREATE INDEX "term_reports_rels_parent_idx" ON "term_reports_rels" USING btree ("parent_id");
  CREATE INDEX "term_reports_rels_path_idx" ON "term_reports_rels" USING btree ("path");
  CREATE INDEX "term_reports_rels_admins_id_idx" ON "term_reports_rels" USING btree ("admins_id");
  CREATE INDEX "term_reports_rels_users_id_idx" ON "term_reports_rels" USING btree ("users_id");
  CREATE INDEX "_term_reports_v_version_subjects_order_idx" ON "_term_reports_v_version_subjects" USING btree ("_order");
  CREATE INDEX "_term_reports_v_version_subjects_parent_id_idx" ON "_term_reports_v_version_subjects" USING btree ("_parent_id");
  CREATE INDEX "_term_reports_v_parent_idx" ON "_term_reports_v" USING btree ("parent_id");
  CREATE INDEX "_term_reports_v_version_version_school_idx" ON "_term_reports_v" USING btree ("version_school_id");
  CREATE INDEX "_term_reports_v_version_version_learner_idx" ON "_term_reports_v" USING btree ("version_learner_id");
  CREATE INDEX "_term_reports_v_version_version_status_idx" ON "_term_reports_v" USING btree ("version_status");
  CREATE INDEX "_term_reports_v_version_version_published_by_idx" ON "_term_reports_v" USING btree ("version_published_by_id");
  CREATE INDEX "_term_reports_v_version_version_updated_at_idx" ON "_term_reports_v" USING btree ("version_updated_at");
  CREATE INDEX "_term_reports_v_version_version_created_at_idx" ON "_term_reports_v" USING btree ("version_created_at");
  CREATE INDEX "_term_reports_v_created_at_idx" ON "_term_reports_v" USING btree ("created_at");
  CREATE INDEX "_term_reports_v_updated_at_idx" ON "_term_reports_v" USING btree ("updated_at");
  CREATE INDEX "_term_reports_v_rels_order_idx" ON "_term_reports_v_rels" USING btree ("order");
  CREATE INDEX "_term_reports_v_rels_parent_idx" ON "_term_reports_v_rels" USING btree ("parent_id");
  CREATE INDEX "_term_reports_v_rels_path_idx" ON "_term_reports_v_rels" USING btree ("path");
  CREATE INDEX "_term_reports_v_rels_admins_id_idx" ON "_term_reports_v_rels" USING btree ("admins_id");
  CREATE INDEX "_term_reports_v_rels_users_id_idx" ON "_term_reports_v_rels" USING btree ("users_id");
  CREATE INDEX "notifications_school_idx" ON "notifications" USING btree ("school_id");
  CREATE INDEX "notifications_recipient_idx" ON "notifications" USING btree ("recipient_id");
  CREATE INDEX "notifications_updated_at_idx" ON "notifications" USING btree ("updated_at");
  CREATE INDEX "notifications_created_at_idx" ON "notifications" USING btree ("created_at");
  CREATE INDEX "notifications_rels_order_idx" ON "notifications_rels" USING btree ("order");
  CREATE INDEX "notifications_rels_parent_idx" ON "notifications_rels" USING btree ("parent_id");
  CREATE INDEX "notifications_rels_path_idx" ON "notifications_rels" USING btree ("path");
  CREATE INDEX "notifications_rels_admins_id_idx" ON "notifications_rels" USING btree ("admins_id");
  CREATE INDEX "notifications_rels_users_id_idx" ON "notifications_rels" USING btree ("users_id");
  CREATE INDEX "_notifications_v_parent_idx" ON "_notifications_v" USING btree ("parent_id");
  CREATE INDEX "_notifications_v_version_version_school_idx" ON "_notifications_v" USING btree ("version_school_id");
  CREATE INDEX "_notifications_v_version_version_recipient_idx" ON "_notifications_v" USING btree ("version_recipient_id");
  CREATE INDEX "_notifications_v_version_version_updated_at_idx" ON "_notifications_v" USING btree ("version_updated_at");
  CREATE INDEX "_notifications_v_version_version_created_at_idx" ON "_notifications_v" USING btree ("version_created_at");
  CREATE INDEX "_notifications_v_created_at_idx" ON "_notifications_v" USING btree ("created_at");
  CREATE INDEX "_notifications_v_updated_at_idx" ON "_notifications_v" USING btree ("updated_at");
  CREATE INDEX "_notifications_v_rels_order_idx" ON "_notifications_v_rels" USING btree ("order");
  CREATE INDEX "_notifications_v_rels_parent_idx" ON "_notifications_v_rels" USING btree ("parent_id");
  CREATE INDEX "_notifications_v_rels_path_idx" ON "_notifications_v_rels" USING btree ("path");
  CREATE INDEX "_notifications_v_rels_admins_id_idx" ON "_notifications_v_rels" USING btree ("admins_id");
  CREATE INDEX "_notifications_v_rels_users_id_idx" ON "_notifications_v_rels" USING btree ("users_id");
  CREATE INDEX "audit_logs_school_idx" ON "audit_logs" USING btree ("school_id");
  CREATE INDEX "audit_logs_actor_idx" ON "audit_logs" USING btree ("actor_id");
  CREATE INDEX "audit_logs_collection_slug_idx" ON "audit_logs" USING btree ("collection_slug");
  CREATE INDEX "audit_logs_document_id_idx" ON "audit_logs" USING btree ("document_id");
  CREATE INDEX "audit_logs_updated_at_idx" ON "audit_logs" USING btree ("updated_at");
  CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");
  CREATE INDEX "audit_logs_rels_order_idx" ON "audit_logs_rels" USING btree ("order");
  CREATE INDEX "audit_logs_rels_parent_idx" ON "audit_logs_rels" USING btree ("parent_id");
  CREATE INDEX "audit_logs_rels_path_idx" ON "audit_logs_rels" USING btree ("path");
  CREATE INDEX "audit_logs_rels_admins_id_idx" ON "audit_logs_rels" USING btree ("admins_id");
  CREATE INDEX "audit_logs_rels_users_id_idx" ON "audit_logs_rels" USING btree ("users_id");
  CREATE INDEX "_audit_logs_v_parent_idx" ON "_audit_logs_v" USING btree ("parent_id");
  CREATE INDEX "_audit_logs_v_version_version_school_idx" ON "_audit_logs_v" USING btree ("version_school_id");
  CREATE INDEX "_audit_logs_v_version_version_actor_idx" ON "_audit_logs_v" USING btree ("version_actor_id");
  CREATE INDEX "_audit_logs_v_version_version_collection_slug_idx" ON "_audit_logs_v" USING btree ("version_collection_slug");
  CREATE INDEX "_audit_logs_v_version_version_document_id_idx" ON "_audit_logs_v" USING btree ("version_document_id");
  CREATE INDEX "_audit_logs_v_version_version_updated_at_idx" ON "_audit_logs_v" USING btree ("version_updated_at");
  CREATE INDEX "_audit_logs_v_version_version_created_at_idx" ON "_audit_logs_v" USING btree ("version_created_at");
  CREATE INDEX "_audit_logs_v_created_at_idx" ON "_audit_logs_v" USING btree ("created_at");
  CREATE INDEX "_audit_logs_v_updated_at_idx" ON "_audit_logs_v" USING btree ("updated_at");
  CREATE INDEX "_audit_logs_v_rels_order_idx" ON "_audit_logs_v_rels" USING btree ("order");
  CREATE INDEX "_audit_logs_v_rels_parent_idx" ON "_audit_logs_v_rels" USING btree ("parent_id");
  CREATE INDEX "_audit_logs_v_rels_path_idx" ON "_audit_logs_v_rels" USING btree ("path");
  CREATE INDEX "_audit_logs_v_rels_admins_id_idx" ON "_audit_logs_v_rels" USING btree ("admins_id");
  CREATE INDEX "_audit_logs_v_rels_users_id_idx" ON "_audit_logs_v_rels" USING btree ("users_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_admins_id_idx" ON "payload_locked_documents_rels" USING btree ("admins_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_folders_id_idx" ON "payload_locked_documents_rels" USING btree ("folders_id");
  CREATE INDEX "payload_locked_documents_rels_tags_id_idx" ON "payload_locked_documents_rels" USING btree ("tags_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_grades_id_idx" ON "payload_locked_documents_rels" USING btree ("grades_id");
  CREATE INDEX "payload_locked_documents_rels_classes_id_idx" ON "payload_locked_documents_rels" USING btree ("classes_id");
  CREATE INDEX "payload_locked_documents_rels_staff_id_idx" ON "payload_locked_documents_rels" USING btree ("staff_id");
  CREATE INDEX "payload_locked_documents_rels_learners_id_idx" ON "payload_locked_documents_rels" USING btree ("learners_id");
  CREATE INDEX "payload_locked_documents_rels_admissions_id_idx" ON "payload_locked_documents_rels" USING btree ("admissions_id");
  CREATE INDEX "payload_locked_documents_rels_events_id_idx" ON "payload_locked_documents_rels" USING btree ("events_id");
  CREATE INDEX "payload_locked_documents_rels_news_id_idx" ON "payload_locked_documents_rels" USING btree ("news_id");
  CREATE INDEX "payload_locked_documents_rels_attendance_id_idx" ON "payload_locked_documents_rels" USING btree ("attendance_id");
  CREATE INDEX "payload_locked_documents_rels_assessments_id_idx" ON "payload_locked_documents_rels" USING btree ("assessments_id");
  CREATE INDEX "payload_locked_documents_rels_protected_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("protected_documents_id");
  CREATE INDEX "payload_locked_documents_rels_contact_messages_id_idx" ON "payload_locked_documents_rels" USING btree ("contact_messages_id");
  CREATE INDEX "payload_locked_documents_rels_schools_id_idx" ON "payload_locked_documents_rels" USING btree ("schools_id");
  CREATE INDEX "payload_locked_documents_rels_subjects_id_idx" ON "payload_locked_documents_rels" USING btree ("subjects_id");
  CREATE INDEX "payload_locked_documents_rels_teacher_assignments_id_idx" ON "payload_locked_documents_rels" USING btree ("teacher_assignments_id");
  CREATE INDEX "payload_locked_documents_rels_assignments_id_idx" ON "payload_locked_documents_rels" USING btree ("assignments_id");
  CREATE INDEX "payload_locked_documents_rels_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("submissions_id");
  CREATE INDEX "payload_locked_documents_rels_live_sessions_id_idx" ON "payload_locked_documents_rels" USING btree ("live_sessions_id");
  CREATE INDEX "payload_locked_documents_rels_live_attendance_id_idx" ON "payload_locked_documents_rels" USING btree ("live_attendance_id");
  CREATE INDEX "payload_locked_documents_rels_lessons_id_idx" ON "payload_locked_documents_rels" USING btree ("lessons_id");
  CREATE INDEX "payload_locked_documents_rels_lesson_progress_id_idx" ON "payload_locked_documents_rels" USING btree ("lesson_progress_id");
  CREATE INDEX "payload_locked_documents_rels_tests_id_idx" ON "payload_locked_documents_rels" USING btree ("tests_id");
  CREATE INDEX "payload_locked_documents_rels_test_attempts_id_idx" ON "payload_locked_documents_rels" USING btree ("test_attempts_id");
  CREATE INDEX "payload_locked_documents_rels_term_reports_id_idx" ON "payload_locked_documents_rels" USING btree ("term_reports_id");
  CREATE INDEX "payload_locked_documents_rels_notifications_id_idx" ON "payload_locked_documents_rels" USING btree ("notifications_id");
  CREATE INDEX "payload_locked_documents_rels_audit_logs_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_logs_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_admins_id_idx" ON "payload_preferences_rels" USING btree ("admins_id");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "payload_llm_instructions_entity_slug_idx" ON "payload_llm_instructions" USING btree ("entity_slug");
  CREATE INDEX "payload_llm_instructions_updated_at_idx" ON "payload_llm_instructions" USING btree ("updated_at");
  CREATE INDEX "payload_llm_instructions_created_at_idx" ON "payload_llm_instructions" USING btree ("created_at");
  CREATE INDEX "payload_llm_instructions_rels_order_idx" ON "payload_llm_instructions_rels" USING btree ("order");
  CREATE INDEX "payload_llm_instructions_rels_parent_idx" ON "payload_llm_instructions_rels" USING btree ("parent_id");
  CREATE INDEX "payload_llm_instructions_rels_path_idx" ON "payload_llm_instructions_rels" USING btree ("path");
  CREATE INDEX "payload_llm_instructions_rels_admins_id_idx" ON "payload_llm_instructions_rels" USING btree ("admins_id");
  CREATE INDEX "payload_llm_instructions_rels_users_id_idx" ON "payload_llm_instructions_rels" USING btree ("users_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "admins" CASCADE;
  DROP TABLE "admins_rels" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_rels" CASCADE;
  DROP TABLE "_media_v" CASCADE;
  DROP TABLE "_media_v_rels" CASCADE;
  DROP TABLE "folders" CASCADE;
  DROP TABLE "folders_rels" CASCADE;
  DROP TABLE "_folders_v" CASCADE;
  DROP TABLE "_folders_v_rels" CASCADE;
  DROP TABLE "tags" CASCADE;
  DROP TABLE "tags_rels" CASCADE;
  DROP TABLE "_tags_v" CASCADE;
  DROP TABLE "_tags_v_rels" CASCADE;
  DROP TABLE "users_roles" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "users_rels" CASCADE;
  DROP TABLE "_users_v_version_roles" CASCADE;
  DROP TABLE "_users_v" CASCADE;
  DROP TABLE "_users_v_rels" CASCADE;
  DROP TABLE "grades_subjects" CASCADE;
  DROP TABLE "grades" CASCADE;
  DROP TABLE "grades_rels" CASCADE;
  DROP TABLE "_grades_v_version_subjects" CASCADE;
  DROP TABLE "_grades_v" CASCADE;
  DROP TABLE "_grades_v_rels" CASCADE;
  DROP TABLE "classes_subjects" CASCADE;
  DROP TABLE "classes_announcements" CASCADE;
  DROP TABLE "classes_homework" CASCADE;
  DROP TABLE "classes" CASCADE;
  DROP TABLE "classes_rels" CASCADE;
  DROP TABLE "_classes_v_version_subjects" CASCADE;
  DROP TABLE "_classes_v_version_announcements" CASCADE;
  DROP TABLE "_classes_v_version_homework" CASCADE;
  DROP TABLE "_classes_v" CASCADE;
  DROP TABLE "_classes_v_rels" CASCADE;
  DROP TABLE "staff_qualifications" CASCADE;
  DROP TABLE "staff_subjects" CASCADE;
  DROP TABLE "staff" CASCADE;
  DROP TABLE "staff_rels" CASCADE;
  DROP TABLE "_staff_v_version_qualifications" CASCADE;
  DROP TABLE "_staff_v_version_subjects" CASCADE;
  DROP TABLE "_staff_v" CASCADE;
  DROP TABLE "_staff_v_rels" CASCADE;
  DROP TABLE "learners_guardian_emails" CASCADE;
  DROP TABLE "learners" CASCADE;
  DROP TABLE "learners_rels" CASCADE;
  DROP TABLE "_learners_v_version_guardian_emails" CASCADE;
  DROP TABLE "_learners_v" CASCADE;
  DROP TABLE "_learners_v_rels" CASCADE;
  DROP TABLE "admissions" CASCADE;
  DROP TABLE "admissions_rels" CASCADE;
  DROP TABLE "_admissions_v" CASCADE;
  DROP TABLE "_admissions_v_rels" CASCADE;
  DROP TABLE "events" CASCADE;
  DROP TABLE "events_rels" CASCADE;
  DROP TABLE "_events_v" CASCADE;
  DROP TABLE "_events_v_rels" CASCADE;
  DROP TABLE "news" CASCADE;
  DROP TABLE "news_rels" CASCADE;
  DROP TABLE "_news_v" CASCADE;
  DROP TABLE "_news_v_rels" CASCADE;
  DROP TABLE "attendance" CASCADE;
  DROP TABLE "attendance_rels" CASCADE;
  DROP TABLE "_attendance_v" CASCADE;
  DROP TABLE "_attendance_v_rels" CASCADE;
  DROP TABLE "assessments" CASCADE;
  DROP TABLE "assessments_rels" CASCADE;
  DROP TABLE "_assessments_v" CASCADE;
  DROP TABLE "_assessments_v_rels" CASCADE;
  DROP TABLE "protected_documents" CASCADE;
  DROP TABLE "protected_documents_rels" CASCADE;
  DROP TABLE "_protected_documents_v" CASCADE;
  DROP TABLE "_protected_documents_v_rels" CASCADE;
  DROP TABLE "contact_messages" CASCADE;
  DROP TABLE "contact_messages_rels" CASCADE;
  DROP TABLE "_contact_messages_v" CASCADE;
  DROP TABLE "_contact_messages_v_rels" CASCADE;
  DROP TABLE "schools" CASCADE;
  DROP TABLE "schools_rels" CASCADE;
  DROP TABLE "_schools_v" CASCADE;
  DROP TABLE "_schools_v_rels" CASCADE;
  DROP TABLE "subjects" CASCADE;
  DROP TABLE "subjects_rels" CASCADE;
  DROP TABLE "_subjects_v" CASCADE;
  DROP TABLE "_subjects_v_rels" CASCADE;
  DROP TABLE "teacher_assignments" CASCADE;
  DROP TABLE "teacher_assignments_rels" CASCADE;
  DROP TABLE "_teacher_assignments_v" CASCADE;
  DROP TABLE "_teacher_assignments_v_rels" CASCADE;
  DROP TABLE "assignments" CASCADE;
  DROP TABLE "assignments_rels" CASCADE;
  DROP TABLE "_assignments_v" CASCADE;
  DROP TABLE "_assignments_v_rels" CASCADE;
  DROP TABLE "submissions" CASCADE;
  DROP TABLE "submissions_rels" CASCADE;
  DROP TABLE "_submissions_v" CASCADE;
  DROP TABLE "_submissions_v_rels" CASCADE;
  DROP TABLE "live_sessions" CASCADE;
  DROP TABLE "live_sessions_rels" CASCADE;
  DROP TABLE "_live_sessions_v" CASCADE;
  DROP TABLE "_live_sessions_v_rels" CASCADE;
  DROP TABLE "live_attendance" CASCADE;
  DROP TABLE "live_attendance_rels" CASCADE;
  DROP TABLE "_live_attendance_v" CASCADE;
  DROP TABLE "_live_attendance_v_rels" CASCADE;
  DROP TABLE "lessons_materials" CASCADE;
  DROP TABLE "lessons_chapters" CASCADE;
  DROP TABLE "lessons" CASCADE;
  DROP TABLE "lessons_rels" CASCADE;
  DROP TABLE "_lessons_v_version_materials" CASCADE;
  DROP TABLE "_lessons_v_version_chapters" CASCADE;
  DROP TABLE "_lessons_v" CASCADE;
  DROP TABLE "_lessons_v_rels" CASCADE;
  DROP TABLE "lesson_progress" CASCADE;
  DROP TABLE "lesson_progress_rels" CASCADE;
  DROP TABLE "_lesson_progress_v" CASCADE;
  DROP TABLE "_lesson_progress_v_rels" CASCADE;
  DROP TABLE "tests_questions_options" CASCADE;
  DROP TABLE "tests_questions" CASCADE;
  DROP TABLE "tests" CASCADE;
  DROP TABLE "tests_rels" CASCADE;
  DROP TABLE "_tests_v_version_questions_options" CASCADE;
  DROP TABLE "_tests_v_version_questions" CASCADE;
  DROP TABLE "_tests_v" CASCADE;
  DROP TABLE "_tests_v_rels" CASCADE;
  DROP TABLE "test_attempts" CASCADE;
  DROP TABLE "test_attempts_rels" CASCADE;
  DROP TABLE "_test_attempts_v" CASCADE;
  DROP TABLE "_test_attempts_v_rels" CASCADE;
  DROP TABLE "term_reports_subjects" CASCADE;
  DROP TABLE "term_reports" CASCADE;
  DROP TABLE "term_reports_rels" CASCADE;
  DROP TABLE "_term_reports_v_version_subjects" CASCADE;
  DROP TABLE "_term_reports_v" CASCADE;
  DROP TABLE "_term_reports_v_rels" CASCADE;
  DROP TABLE "notifications" CASCADE;
  DROP TABLE "notifications_rels" CASCADE;
  DROP TABLE "_notifications_v" CASCADE;
  DROP TABLE "_notifications_v_rels" CASCADE;
  DROP TABLE "audit_logs" CASCADE;
  DROP TABLE "audit_logs_rels" CASCADE;
  DROP TABLE "_audit_logs_v" CASCADE;
  DROP TABLE "_audit_logs_v_rels" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "payload_llm_instructions" CASCADE;
  DROP TABLE "payload_llm_instructions_rels" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_users_roles";
  DROP TYPE "public"."enum_users_employment_type";
  DROP TYPE "public"."enum_users_status";
  DROP TYPE "public"."enum__users_v_version_roles";
  DROP TYPE "public"."enum__users_v_version_employment_type";
  DROP TYPE "public"."enum__users_v_version_status";
  DROP TYPE "public"."enum_grades_phase";
  DROP TYPE "public"."enum__grades_v_version_phase";
  DROP TYPE "public"."enum_classes_stream";
  DROP TYPE "public"."enum__classes_v_version_stream";
  DROP TYPE "public"."enum_staff_position";
  DROP TYPE "public"."enum_staff_phase";
  DROP TYPE "public"."enum__staff_v_version_position";
  DROP TYPE "public"."enum__staff_v_version_phase";
  DROP TYPE "public"."enum_learners_status";
  DROP TYPE "public"."enum__learners_v_version_status";
  DROP TYPE "public"."enum_admissions_status";
  DROP TYPE "public"."enum__admissions_v_version_status";
  DROP TYPE "public"."enum_events_category";
  DROP TYPE "public"."enum__events_v_version_category";
  DROP TYPE "public"."enum_news_category";
  DROP TYPE "public"."enum_news_status";
  DROP TYPE "public"."enum__news_v_version_category";
  DROP TYPE "public"."enum__news_v_version_status";
  DROP TYPE "public"."enum__news_v_published_locale";
  DROP TYPE "public"."enum_attendance_status";
  DROP TYPE "public"."enum__attendance_v_version_status";
  DROP TYPE "public"."enum_assessments_term";
  DROP TYPE "public"."enum__assessments_v_version_term";
  DROP TYPE "public"."enum_protected_documents_category";
  DROP TYPE "public"."enum__protected_documents_v_version_category";
  DROP TYPE "public"."enum_contact_messages_status";
  DROP TYPE "public"."enum__contact_messages_v_version_status";
  DROP TYPE "public"."enum_schools_status";
  DROP TYPE "public"."enum_schools_plan";
  DROP TYPE "public"."enum__schools_v_version_status";
  DROP TYPE "public"."enum__schools_v_version_plan";
  DROP TYPE "public"."enum_assignments_kind";
  DROP TYPE "public"."enum_assignments_status";
  DROP TYPE "public"."enum__assignments_v_version_kind";
  DROP TYPE "public"."enum__assignments_v_version_status";
  DROP TYPE "public"."enum_submissions_status";
  DROP TYPE "public"."enum__submissions_v_version_status";
  DROP TYPE "public"."enum_live_sessions_status";
  DROP TYPE "public"."enum__live_sessions_v_version_status";
  DROP TYPE "public"."enum_lessons_status";
  DROP TYPE "public"."enum_lessons_approval_status";
  DROP TYPE "public"."enum_lessons_publish_status";
  DROP TYPE "public"."enum__lessons_v_version_status";
  DROP TYPE "public"."enum__lessons_v_version_approval_status";
  DROP TYPE "public"."enum__lessons_v_version_publish_status";
  DROP TYPE "public"."enum_tests_questions_type";
  DROP TYPE "public"."enum_tests_questions_correct_bool";
  DROP TYPE "public"."enum_tests_kind";
  DROP TYPE "public"."enum_tests_term";
  DROP TYPE "public"."enum_tests_status";
  DROP TYPE "public"."enum__tests_v_version_questions_type";
  DROP TYPE "public"."enum__tests_v_version_questions_correct_bool";
  DROP TYPE "public"."enum__tests_v_version_kind";
  DROP TYPE "public"."enum__tests_v_version_term";
  DROP TYPE "public"."enum__tests_v_version_status";
  DROP TYPE "public"."enum_test_attempts_status";
  DROP TYPE "public"."enum__test_attempts_v_version_status";
  DROP TYPE "public"."enum_term_reports_term";
  DROP TYPE "public"."enum_term_reports_status";
  DROP TYPE "public"."enum__term_reports_v_version_term";
  DROP TYPE "public"."enum__term_reports_v_version_status";
  DROP TYPE "public"."enum_notifications_type";
  DROP TYPE "public"."enum__notifications_v_version_type";
  DROP TYPE "public"."enum_payload_llm_instructions_entity_type";`)
}
