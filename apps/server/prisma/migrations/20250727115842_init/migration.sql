-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'AGENT', 'ADMIN', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "OnOff" AS ENUM ('on', 'off');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('busy', 'available');

-- CreateTable
CREATE TABLE "all_call_info" (
    "id" SERIAL NOT NULL,
    "call_sid" VARCHAR(255) NOT NULL,
    "from_number" VARCHAR(20),
    "to_number" VARCHAR(20),
    "caller_id" VARCHAR(20),
    "status" VARCHAR(50),
    "direction" VARCHAR(20),
    "start_time" TIMESTAMP(6),
    "end_time" TIMESTAMP(6),
    "duration" INTEGER DEFAULT 0,
    "call_duration" INTEGER DEFAULT 0,
    "call_type" VARCHAR(50),
    "recording_url" TEXT,
    "recording_status" VARCHAR(50),
    "recording_duration" INTEGER DEFAULT 0,
    "price" DECIMAL(10,4) DEFAULT 0,
    "price_unit" VARCHAR(10),
    "answered_by" VARCHAR(50),
    "hangup_cause" VARCHAR(100),
    "error_code" VARCHAR(50),
    "error_message" TEXT,
    "digits" VARCHAR(10),
    "custom_field" TEXT,
    "created_time" TIMESTAMP(6),
    "updated_time" TIMESTAMP(6),
    "fetch_date" DATE,
    "raw_call_data" JSONB,
    "stored_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "agent_id" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "all_call_info_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "call_campaign_info" (
    "id" SERIAL NOT NULL,
    "call_sid" VARCHAR(255),
    "campaign_sid" VARCHAR(255),
    "from_number" VARCHAR(50),
    "to_number" VARCHAR(50),
    "caller_id" VARCHAR(50),
    "status" VARCHAR(100),
    "start_time" VARCHAR(255),
    "end_time" VARCHAR(255),
    "duration" INTEGER DEFAULT 0,
    "call_duration" INTEGER DEFAULT 0,
    "direction" VARCHAR(50),
    "call_type" VARCHAR(50),
    "recording_url" TEXT,
    "recording_status" VARCHAR(100),
    "recording_duration" INTEGER DEFAULT 0,
    "digits" VARCHAR(100),
    "price" DECIMAL(10,4) DEFAULT 0,
    "price_unit" VARCHAR(10),
    "error_code" VARCHAR(100),
    "error_message" TEXT,
    "answered_by" VARCHAR(100),
    "machine_detection" VARCHAR(100),
    "hangup_cause" VARCHAR(100),
    "status_callback_url" TEXT,
    "status_callback_method" VARCHAR(10),
    "custom_field" TEXT,
    "created_time" VARCHAR(255),
    "updated_time" VARCHAR(255),
    "stored_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "original_call_data" JSONB,

    CONSTRAINT "call_campaign_info_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "call_request" (
    "id" SERIAL NOT NULL,
    "phone_number" VARCHAR(20) NOT NULL,
    "type" TEXT NOT NULL,
    "logged_at" TIMESTAMP(6) NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "agent_id" TEXT,
    "remarks" TEXT,
    "user_id" TEXT,
    "name" TEXT,
    "city" TEXT,
    "age" TEXT,
    "date" DATE,
    "time" TIME(6),
    "pincode" TEXT,
    "status" TEXT,
    "reason" TEXT,
    "area" TEXT DEFAULT 'NO',

    CONSTRAINT "call_request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_call_details" (
    "id" SERIAL NOT NULL,
    "campaign_id" VARCHAR(255),
    "total_calls" INTEGER DEFAULT 0,
    "timestamp" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "status" VARCHAR(100),
    "campaign_summary" JSONB,

    CONSTRAINT "campaign_call_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_status_logs" (
    "id" SERIAL NOT NULL,
    "timestamp" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "campaign_sid" VARCHAR(255),
    "status" VARCHAR(100),
    "total_calls" INTEGER DEFAULT 0,
    "successful_calls" INTEGER DEFAULT 0,
    "failed_calls" INTEGER DEFAULT 0,
    "busy_calls" INTEGER DEFAULT 0,
    "no_answer_calls" INTEGER DEFAULT 0,
    "created_time" VARCHAR(255),
    "updated_time" VARCHAR(255),
    "start_time" VARCHAR(255),
    "end_time" VARCHAR(255),
    "data" JSONB,

    CONSTRAINT "campaign_status_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" SERIAL NOT NULL,
    "campaign_id" VARCHAR(255),
    "campaign_sid" VARCHAR(255),
    "name" VARCHAR(255),
    "type" VARCHAR(50),
    "campaign_status" VARCHAR(100),
    "status" VARCHAR(100),
    "caller_id" VARCHAR(50),
    "url" TEXT,
    "method" VARCHAR(10),
    "recording" VARCHAR(50),
    "total_calls" INTEGER DEFAULT 0,
    "successful_calls" INTEGER DEFAULT 0,
    "failed_calls" INTEGER DEFAULT 0,
    "busy_calls" INTEGER DEFAULT 0,
    "no_answer_calls" INTEGER DEFAULT 0,
    "created_time" VARCHAR(255),
    "updated_time" VARCHAR(255),
    "start_time" VARCHAR(255),
    "end_time" VARCHAR(255),
    "status_callback_url" TEXT,
    "status_callback_method" VARCHAR(10),
    "report_url" TEXT,
    "retries" JSONB,
    "from_numbers" JSONB,
    "campaign_data" JSONB,
    "timestamp" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "fetched_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "connect2call_callback_errors" (
    "id" SERIAL NOT NULL,
    "error_message" TEXT NOT NULL,
    "callback_data" JSONB,
    "timestamp" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "connect2call_callback_errors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "connect2call_requests" (
    "id" SERIAL NOT NULL,
    "call_sid" VARCHAR(255),
    "from_number" VARCHAR(20) NOT NULL,
    "to_number" VARCHAR(20) NOT NULL,
    "caller_id" VARCHAR(20),
    "status" VARCHAR(50) DEFAULT 'initiated',
    "direction" VARCHAR(50) DEFAULT 'outbound-api',
    "date_created" TIMESTAMPTZ(6),
    "date_updated" TIMESTAMPTZ(6),
    "start_time" TIMESTAMPTZ(6),
    "end_time" TIMESTAMPTZ(6),
    "duration" INTEGER DEFAULT 0,
    "price" DECIMAL(10,4) DEFAULT 0,
    "price_unit" VARCHAR(10) DEFAULT 'USD',
    "answered_by" VARCHAR(50),
    "forwarded_from" VARCHAR(20),
    "caller_name" VARCHAR(100),
    "uri" TEXT,
    "account_sid" VARCHAR(255),
    "error_code" VARCHAR(50),
    "error_message" TEXT,
    "recording_url" TEXT,
    "recording_sid" VARCHAR(255),
    "recording_duration" INTEGER DEFAULT 0,
    "hangup_cause" VARCHAR(100),
    "last_api_sync" TIMESTAMPTZ(6),
    "last_updated" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "original_response" JSONB,

    CONSTRAINT "connect2call_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "connect2call_status_logs" (
    "id" SERIAL NOT NULL,
    "call_sid" VARCHAR(255) NOT NULL,
    "received_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "callback_data" JSONB,

    CONSTRAINT "connect2call_status_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_fetch_logs" (
    "id" SERIAL NOT NULL,
    "fetch_date" DATE NOT NULL,
    "total_calls_fetched" INTEGER DEFAULT 0,
    "calls_saved" INTEGER DEFAULT 0,
    "calls_skipped" INTEGER DEFAULT 0,
    "fetch_time" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "status" VARCHAR(50) DEFAULT 'pending',
    "details" JSONB,
    "error_message" TEXT,

    CONSTRAINT "daily_fetch_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "digit_template_errors" (
    "id" SERIAL NOT NULL,
    "phone_number" TEXT,
    "digit" TEXT,
    "error" TEXT,
    "stack" TEXT,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "digit_template_errors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exotel_user_history" (
    "id" SERIAL NOT NULL,
    "phone_number" VARCHAR(50) NOT NULL,
    "assigned_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "agent_id" TEXT,

    CONSTRAINT "exotel_user_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exotel_users" (
    "id" SERIAL NOT NULL,
    "phone_number" VARCHAR(50) NOT NULL,
    "status" VARCHAR(100),
    "assigned_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "agent_id" TEXT,

    CONSTRAINT "exotel_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "failed_template_attempts" (
    "id" SERIAL NOT NULL,
    "phone_number" TEXT,
    "template_id" TEXT,
    "variables" JSONB,
    "digit" TEXT,
    "error" TEXT,
    "source" TEXT,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "failed_template_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interakt_user_history" (
    "id" SERIAL NOT NULL,
    "phone_number" TEXT,
    "agent_id" TEXT,
    "assigned_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "action" TEXT,

    CONSTRAINT "interakt_user_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interakt_users" (
    "phone_number" TEXT NOT NULL,
    "last_message" TEXT,
    "type" TEXT,
    "last_updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "agent_id" TEXT,
    "status" TEXT,

    CONSTRAINT "interakt_users_pkey" PRIMARY KEY ("phone_number")
);

-- CreateTable
CREATE TABLE "messages" (
    "id" SERIAL NOT NULL,
    "phone_number" TEXT NOT NULL,
    "message" TEXT,
    "type" TEXT DEFAULT 'incoming_message',
    "template_id" TEXT,
    "message_id" TEXT,
    "media_url" TEXT,
    "media_type" TEXT,
    "file_name" TEXT,
    "responded" BOOLEAN DEFAULT false,
    "message_delivery_status" TEXT,
    "read_status" TEXT DEFAULT 'not_read',
    "delivery_timestamp" TIMESTAMPTZ(6),
    "read_timestamp" TIMESTAMPTZ(6),
    "failed_reason" TEXT,
    "timestamp" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "responded_at" TIMESTAMPTZ(6),
    "delivered_timestamp" TIMESTAMPTZ(6),
    "failed_timestamp" TIMESTAMPTZ(6),
    "sent_timestamp" TIMESTAMPTZ(6),
    "agent_id" TEXT,
    "template_info" JSONB,
    "from_phone" VARCHAR,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scalls" (
    "id" SERIAL NOT NULL,
    "phone_number" TEXT NOT NULL,
    "agent_id" TEXT,
    "assigned_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "last_message" TEXT,
    "last_updated_at" TIMESTAMPTZ(6),
    "moved_to_scalls_at" TIMESTAMPTZ(6),
    "reason" TEXT,
    "status" TEXT,
    "type" TEXT,
    "updated_at" TIMESTAMPTZ(6),
    "template_id" TEXT,
    "variables" JSONB,
    "temp_status" TEXT,
    "original_created_at" TIMESTAMPTZ(6),
    "moved_date" DATE,
    "moved_time" TEXT,
    "template_sent" VARCHAR(255),
    "template_success" BOOLEAN,

    CONSTRAINT "scalls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "singlecall_logs" (
    "id" SERIAL NOT NULL,
    "timestamp" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "call_sid" VARCHAR(255),
    "call_status" VARCHAR(50),
    "call_from" VARCHAR(50),
    "call_to" VARCHAR(50),
    "direction" VARCHAR(50),
    "start_time" TIMESTAMP(6),
    "end_time" TIMESTAMP(6),
    "duration" INTEGER,
    "recording_url" TEXT,
    "hangup_cause" VARCHAR(100),
    "error_code" VARCHAR(50),
    "error_message" TEXT,
    "full_callback_data" JSONB,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "singlecall_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "singlecall_requests" (
    "id" SERIAL NOT NULL,
    "timestamp" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "initiated_to" VARCHAR(50),
    "status" VARCHAR(50),
    "sid" VARCHAR(255),
    "duration" INTEGER,
    "direction" VARCHAR(50),
    "recording_url" TEXT,
    "full_response" JSONB,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "singlecall_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spickups" (
    "id" SERIAL NOT NULL,
    "phone_number" TEXT NOT NULL,
    "pickup_status" TEXT,
    "previous_template" TEXT,
    "next_template" TEXT,
    "user_response" TEXT,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "spickups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "template_tracking" (
    "id" SERIAL NOT NULL,
    "phone_number" TEXT NOT NULL,
    "template_id" TEXT NOT NULL,
    "variables" JSONB,
    "checked" BOOLEAN DEFAULT false,
    "processed" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "date" DATE,
    "time" TEXT,
    "checked_at" TIMESTAMPTZ(6),
    "checked_date" DATE,
    "checked_time" TEXT,
    "processed_at" TIMESTAMPTZ(6),
    "processed_reason" TEXT,

    CONSTRAINT "template_tracking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agents" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "image_url" TEXT,
    "role" "Role" NOT NULL,
    "mobile_number" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interakt_agent" (
    "agent_id" TEXT NOT NULL,
    "gone" "OnOff" NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "last_active_at" TIMESTAMP(3),

    CONSTRAINT "interakt_agent_pkey" PRIMARY KEY ("agent_id")
);

-- CreateTable
CREATE TABLE "exotel_agent" (
    "agent_id" TEXT NOT NULL,
    "incoming_available" "OnOff" NOT NULL,
    "outgoing_available" "OnOff" NOT NULL,
    "status" "Status" NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    "last_call_at" TIMESTAMP(3),

    CONSTRAINT "exotel_agent_pkey" PRIMARY KEY ("agent_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "all_call_info_call_sid_key" ON "all_call_info"("call_sid");

-- CreateIndex
CREATE INDEX "idx_all_call_info_call_sid" ON "all_call_info"("call_sid");

-- CreateIndex
CREATE INDEX "idx_all_call_info_fetch_date" ON "all_call_info"("fetch_date");

-- CreateIndex
CREATE INDEX "idx_all_call_info_from_number" ON "all_call_info"("from_number");

-- CreateIndex
CREATE INDEX "idx_all_call_info_start_time" ON "all_call_info"("start_time");

-- CreateIndex
CREATE INDEX "idx_all_call_info_status" ON "all_call_info"("status");

-- CreateIndex
CREATE INDEX "idx_all_call_info_to_number" ON "all_call_info"("to_number");

-- CreateIndex
CREATE INDEX "idx_call_campaign_info_call_sid" ON "call_campaign_info"("call_sid");

-- CreateIndex
CREATE INDEX "idx_call_campaign_info_campaign_sid" ON "call_campaign_info"("campaign_sid");

-- CreateIndex
CREATE INDEX "idx_cr_agent" ON "call_request"("agent_id");

-- CreateIndex
CREATE INDEX "idx_cr_created_at" ON "call_request"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_cr_phone" ON "call_request"("phone_number");

-- CreateIndex
CREATE INDEX "idx_cr_remarks" ON "call_request"("remarks");

-- CreateIndex
CREATE INDEX "idx_campaign_call_details_campaign_id" ON "campaign_call_details"("campaign_id");

-- CreateIndex
CREATE INDEX "idx_campaign_status_logs_campaign_sid" ON "campaign_status_logs"("campaign_sid");

-- CreateIndex
CREATE INDEX "idx_campaigns_campaign_id" ON "campaigns"("campaign_id");

-- CreateIndex
CREATE INDEX "idx_connect2call_callback_errors_timestamp" ON "connect2call_callback_errors"("timestamp" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "connect2call_requests_call_sid_key" ON "connect2call_requests"("call_sid");

-- CreateIndex
CREATE INDEX "idx_connect2call_requests_call_sid" ON "connect2call_requests"("call_sid");

-- CreateIndex
CREATE INDEX "idx_connect2call_requests_created_at" ON "connect2call_requests"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_connect2call_requests_from_number" ON "connect2call_requests"("from_number");

-- CreateIndex
CREATE INDEX "idx_connect2call_requests_status" ON "connect2call_requests"("status");

-- CreateIndex
CREATE INDEX "idx_connect2call_requests_to_number" ON "connect2call_requests"("to_number");

-- CreateIndex
CREATE INDEX "idx_connect2call_status_logs_call_sid" ON "connect2call_status_logs"("call_sid");

-- CreateIndex
CREATE INDEX "idx_connect2call_status_logs_received_at" ON "connect2call_status_logs"("received_at" DESC);

-- CreateIndex
CREATE INDEX "idx_daily_fetch_logs_date" ON "daily_fetch_logs"("fetch_date");

-- CreateIndex
CREATE INDEX "idx_daily_fetch_logs_status" ON "daily_fetch_logs"("status");

-- CreateIndex
CREATE INDEX "idx_exotel_history_phone" ON "exotel_user_history"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "exotel_users_phone_number_key" ON "exotel_users"("phone_number");

-- CreateIndex
CREATE INDEX "idx_exotel_users_phone" ON "exotel_users"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "messages_message_id_key" ON "messages"("message_id");

-- CreateIndex
CREATE INDEX "idx_singlecall_logs_call_sid" ON "singlecall_logs"("call_sid");

-- CreateIndex
CREATE INDEX "idx_singlecall_logs_timestamp" ON "singlecall_logs"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "singlecall_requests_sid_key" ON "singlecall_requests"("sid");

-- CreateIndex
CREATE INDEX "idx_singlecall_requests_initiated_to" ON "singlecall_requests"("initiated_to");

-- CreateIndex
CREATE INDEX "idx_singlecall_requests_sid" ON "singlecall_requests"("sid");

-- CreateIndex
CREATE INDEX "idx_singlecall_requests_timestamp" ON "singlecall_requests"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "agents_email_key" ON "agents"("email");

-- AddForeignKey
ALTER TABLE "interakt_agent" ADD CONSTRAINT "interakt_agent_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exotel_agent" ADD CONSTRAINT "exotel_agent_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
