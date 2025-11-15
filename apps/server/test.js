// generator client {
//     provider = "prisma-client-js"
//   }
  
//   datasource db {
//     provider = "postgresql"
//     url      = env("DATABASE_URL")
//   }
  
//   model all_call_info {
//     id                 Int       @id @default(autoincrement())
//     call_sid           String    @unique @db.VarChar(255)
//     from_number        String?   @db.VarChar(20)
//     to_number          String?   @db.VarChar(20)
//     caller_id          String?   @db.VarChar(20)
//     status             String?   @db.VarChar(50)
//     direction          String?   @db.VarChar(20)
//     start_time         DateTime? @db.Timestamp(6)
//     end_time           DateTime? @db.Timestamp(6)
//     duration           Int?      @default(0)
//     call_duration      Int?      @default(0)
//     call_type          String?   @db.VarChar(50)
//     recording_url      String?
//     recording_status   String?   @db.VarChar(50)
//     recording_duration Int?      @default(0)
//     price              Decimal?  @default(0) @db.Decimal(10, 4)
//     price_unit         String?   @db.VarChar(10)
//     answered_by        String?   @db.VarChar(50)
//     hangup_cause       String?   @db.VarChar(100)
//     error_code         String?   @db.VarChar(50)
//     error_message      String?
//     digits             String?   @db.VarChar(10)
//     custom_field       String?
//     created_time       DateTime? @db.Timestamp(6)
//     updated_time       DateTime? @db.Timestamp(6)
//     fetch_date         DateTime? @db.Date
//     raw_call_data      Json?
//     stored_at          DateTime? @default(now()) @db.Timestamp(6)
//     agent_id           String    @default("")
//     flag               Boolean?    @default(false)
  
//     @@index([call_sid], map: "idx_all_call_info_call_sid")
//     @@index([fetch_date], map: "idx_all_call_info_fetch_date")
//     @@index([from_number], map: "idx_all_call_info_from_number")
//     @@index([start_time], map: "idx_all_call_info_start_time")
//     @@index([status], map: "idx_all_call_info_status")
//     @@index([to_number], map: "idx_all_call_info_to_number")
//   }
  
//   model call_campaign_info {
//     id                     Int       @id @default(autoincrement())
//     call_sid               String?   @db.VarChar(255)
//     campaign_sid           String?   @db.VarChar(255)
//     from_number            String?   @db.VarChar(50)
//     to_number              String?   @db.VarChar(50)
//     caller_id              String?   @db.VarChar(50)
//     status                 String?   @db.VarChar(100)
//     start_time             String?   @db.VarChar(255)
//     end_time               String?   @db.VarChar(255)
//     duration               Int?      @default(0)
//     call_duration          Int?      @default(0)
//     direction              String?   @db.VarChar(50)
//     call_type              String?   @db.VarChar(50)
//     recording_url          String?
//     recording_status       String?   @db.VarChar(100)
//     recording_duration     Int?      @default(0)
//     digits                 String?   @db.VarChar(100)
//     price                  Decimal?  @default(0) @db.Decimal(10, 4)
//     price_unit             String?   @db.VarChar(10)
//     error_code             String?   @db.VarChar(100)
//     error_message          String?
//     answered_by            String?   @db.VarChar(100)
//     machine_detection      String?   @db.VarChar(100)
//     hangup_cause           String?   @db.VarChar(100)
//     status_callback_url    String?
//     status_callback_method String?   @db.VarChar(10)
//     custom_field           String?
//     created_time           String?   @db.VarChar(255)
//     updated_time           String?   @db.VarChar(255)
//     stored_at              DateTime? @default(now()) @db.Timestamp(6)
//     original_call_data     Json?
//     flag                   Boolean?    @default(false)
  
//     @@index([call_sid], map: "idx_call_campaign_info_call_sid")
//     @@index([campaign_sid], map: "idx_call_campaign_info_campaign_sid")
//   }
  
//   model call_request {
//     id           Int       @id @default(autoincrement())
//     phone_number String    @db.VarChar(20)
//     type         String
//     logged_at    DateTime  @db.Timestamp(6)
//     created_at   DateTime  @default(now()) @db.Timestamp(6)
//     updated_at   DateTime  @default(now()) @db.Timestamp(6)
//     agent_id     String?
//     remarks      String?
//     user_id      String?
//     name         String?
//     city         String?
//     age          String?
//     date         DateTime? @db.Date
//     time         DateTime? @db.Time(6)
//     pincode      String?
//     status       String?
//     reason       String?
//     area              String?             @default("NO")
  
  
//     @@index([agent_id], map: "idx_cr_agent")
//     @@index([created_at(sort: Desc)], map: "idx_cr_created_at")
//     @@index([phone_number], map: "idx_cr_phone")
//     @@index([remarks], map: "idx_cr_remarks")
//   }
  
//   model campaign_call_details {
//     id               Int       @id @default(autoincrement())
//     campaign_id      String?   @db.VarChar(255)
//     total_calls      Int?      @default(0)
//     timestamp        DateTime? @default(now()) @db.Timestamp(6)
//     status           String?   @db.VarChar(100)
//     campaign_summary Json?
  
//     @@index([campaign_id], map: "idx_campaign_call_details_campaign_id")
//   }
  
//   model campaign_status_logs {
//     id               Int       @id @default(autoincrement())
//     timestamp        DateTime? @default(now()) @db.Timestamp(6)
//     campaign_sid     String?   @db.VarChar(255)
//     status           String?   @db.VarChar(100)
//     total_calls      Int?      @default(0)
//     successful_calls Int?      @default(0)
//     failed_calls     Int?      @default(0)
//     busy_calls       Int?      @default(0)
//     no_answer_calls  Int?      @default(0)
//     created_time     String?   @db.VarChar(255)
//     updated_time     String?   @db.VarChar(255)
//     start_time       String?   @db.VarChar(255)
//     end_time         String?   @db.VarChar(255)
//     data             Json?
  
//     @@index([campaign_sid], map: "idx_campaign_status_logs_campaign_sid")
//   }
  
//   model campaigns {
//     id                     Int       @id @default(autoincrement())
//     campaign_id            String?   @db.VarChar(255)
//     campaign_sid           String?   @db.VarChar(255)
//     name                   String?   @db.VarChar(255)
//     type                   String?   @db.VarChar(50)
//     campaign_status        String?   @db.VarChar(100)
//     status                 String?   @db.VarChar(100)
//     caller_id              String?   @db.VarChar(50)
//     url                    String?
//     method                 String?   @db.VarChar(10)
//     recording              String?   @db.VarChar(50)
//     total_calls            Int?      @default(0)
//     successful_calls       Int?      @default(0)
//     failed_calls           Int?      @default(0)
//     busy_calls             Int?      @default(0)
//     no_answer_calls        Int?      @default(0)
//     created_time           String?   @db.VarChar(255)
//     updated_time           String?   @db.VarChar(255)
//     start_time             String?   @db.VarChar(255)
//     end_time               String?   @db.VarChar(255)
//     status_callback_url    String?
//     status_callback_method String?   @db.VarChar(10)
//     report_url             String?
//     retries                Json?
//     from_numbers           Json?
//     campaign_data          Json?
//     timestamp              DateTime? @default(now()) @db.Timestamp(6)
//     fetched_at             DateTime? @default(now()) @db.Timestamp(6)
  
//     @@index([campaign_id], map: "idx_campaigns_campaign_id")
//   }
  
//   model connect2call_callback_errors {
//     id            Int       @id @default(autoincrement())
//     error_message String
//     callback_data Json?
//     timestamp     DateTime? @default(now()) @db.Timestamptz(6)
  
//     @@index([timestamp(sort: Desc)], map: "idx_connect2call_callback_errors_timestamp")
//   }
  
//   model connect2call_requests {
//     id                 Int       @id @default(autoincrement())
//     call_sid           String?   @unique @db.VarChar(255)
//     from_number        String    @db.VarChar(20)
//     to_number          String    @db.VarChar(20)
//     caller_id          String?   @db.VarChar(20)
//     status             String?   @default("initiated") @db.VarChar(50)
//     direction          String?   @default("outbound-api") @db.VarChar(50)
//     date_created       DateTime? @db.Timestamptz(6)
//     date_updated       DateTime? @db.Timestamptz(6)
//     start_time         DateTime? @db.Timestamptz(6)
//     end_time           DateTime? @db.Timestamptz(6)
//     duration           Int?      @default(0)
//     price              Decimal?  @default(0) @db.Decimal(10, 4)
//     price_unit         String?   @default("USD") @db.VarChar(10)
//     answered_by        String?   @db.VarChar(50)
//     forwarded_from     String?   @db.VarChar(20)
//     caller_name        String?   @db.VarChar(100)
//     uri                String?
//     account_sid        String?   @db.VarChar(255)
//     error_code         String?   @db.VarChar(50)
//     error_message      String?
//     recording_url      String?
//     recording_sid      String?   @db.VarChar(255)
//     recording_duration Int?      @default(0)
//     hangup_cause       String?   @db.VarChar(100)
//     last_api_sync      DateTime? @db.Timestamptz(6)
//     last_updated       DateTime? @db.Timestamptz(6)
//     created_at         DateTime? @default(now()) @db.Timestamptz(6)
//     original_response  Json?
  
//     @@index([call_sid], map: "idx_connect2call_requests_call_sid")
//     @@index([created_at(sort: Desc)], map: "idx_connect2call_requests_created_at")
//     @@index([from_number], map: "idx_connect2call_requests_from_number")
//     @@index([status], map: "idx_connect2call_requests_status")
//     @@index([to_number], map: "idx_connect2call_requests_to_number")
//   }
  
//   model connect2call_status_logs {
//     id            Int       @id @default(autoincrement())
//     call_sid      String    @db.VarChar(255)
//     received_at   DateTime? @default(now()) @db.Timestamptz(6)
//     callback_data Json?
  
//     @@index([call_sid], map: "idx_connect2call_status_logs_call_sid")
//     @@index([received_at(sort: Desc)], map: "idx_connect2call_status_logs_received_at")
//   }
  
//   model daily_fetch_logs {
//     id                  Int       @id @default(autoincrement())
//     fetch_date          DateTime  @db.Date
//     total_calls_fetched Int?      @default(0)
//     calls_saved         Int?      @default(0)
//     calls_skipped       Int?      @default(0)
//     fetch_time          DateTime? @default(now()) @db.Timestamp(6)
//     status              String?   @default("pending") @db.VarChar(50)
//     details             Json?
//     error_message       String?
  
//     @@index([fetch_date], map: "idx_daily_fetch_logs_date")
//     @@index([status], map: "idx_daily_fetch_logs_status")
//   }
  
//   model digit_template_errors {
//     id           Int       @id @default(autoincrement())
//     phone_number String?
//     digit        String?
//     error        String?
//     stack        String?
//     created_at   DateTime? @default(now()) @db.Timestamptz(6)
//   }
  
//   model exotel_user_history {
//     id           Int          @id @default(autoincrement())
//     phone_number String       @db.VarChar(50)
//     assigned_at  DateTime?    @default(now()) @db.Timestamp(6)
//     created_at   DateTime?    @default(now()) @db.Timestamp(6)
//     agent_id     String?
  
//     @@index([phone_number], map: "idx_exotel_history_phone")
//   }
  
//   model exotel_users {
//     id           Int          @id @default(autoincrement())
//     phone_number String       @db.VarChar(50)
//     status       String?      @db.VarChar(100)
//     assigned_at  DateTime?    @db.Timestamp(6)
//     created_at   DateTime?    @default(now()) @db.Timestamp(6)
//     updated_at   DateTime?    @default(now()) @db.Timestamp(6)
//     agent_id     String?
  
//     @@index([phone_number], map: "idx_exotel_users_phone")
//   }
  
//   model failed_template_attempts {
//     id           Int       @id @default(autoincrement())
//     phone_number String?
//     template_id  String?
//     variables    Json?
//     digit        String?
//     error        String?
//     source       String?
//     created_at   DateTime? @default(now()) @db.Timestamptz(6)
//   }
  

  
//   model interakt_users {
//     phone_number    String         @id
//     last_message    String?
//     type            String?
//     last_updated_at DateTime?      @default(now()) @db.Timestamptz(6)
//     agent_id        String?
//     status          ChatStatus?
  
//     chat_sessions   chat_sessions[]
//     messages        messages[]
//   }
  
//   model messages {
//     id                      Int       @id @default(autoincrement())
//     phone_number            String
//     message                 String?
//     type                    String?   @default("incoming_message")
//     template_id             String?
//     message_id              String?   @unique   
//     media_url               String?
//     media_type              String?
//     file_name               String?
//     responded               Boolean?  @default(false)
//     message_delivery_status String?
//     read_status             String?   @default("not_read")
//     delivery_timestamp      DateTime? @db.Timestamptz(6)
//     read_timestamp          DateTime? @db.Timestamptz(6)
//     failed_reason           String?
//     timestamp               DateTime? @default(now()) @db.Timestamptz(6)
//     created_at              DateTime? @default(now()) @db.Timestamptz(6)
//     responded_at            DateTime? @db.Timestamptz(6)
//     delivered_timestamp     DateTime? @db.Timestamptz(6)
//     failed_timestamp        DateTime? @db.Timestamptz(6)
//     sent_timestamp          DateTime? @db.Timestamptz(6)
//     agent_id                String?
//     template_info           Json?
//     from_phone              String?   @db.VarChar
//     session_id              String?   @db.Uuid
    
//     user                    interakt_users @relation(fields: [phone_number], references: [phone_number])
//     session                 chat_sessions? @relation(fields: [session_id], references: [id])
    
//     @@index([session_id])
//   }
  
//   model scalls {
//     id                  Int       @id @default(autoincrement())
//     phone_number        String
//     agent_id            String?
//     assigned_at         DateTime? @db.Timestamptz(6)
//     created_at          DateTime? @default(now()) @db.Timestamptz(6)
//     last_message        String?
//     last_updated_at     DateTime? @db.Timestamptz(6)
//     moved_to_scalls_at  DateTime? @db.Timestamptz(6)
//     reason              String?
//     status              String?
//     type                String?
//     updated_at          DateTime? @db.Timestamptz(6)
//     template_id         String?
//     variables           Json?
//     temp_status         String?
//     original_created_at DateTime? @db.Timestamptz(6)
//     moved_date          DateTime? @db.Date
//     moved_time          String?
//     template_sent       String?   @db.VarChar(255)
//     template_success    Boolean?
//   }
  
//   model singlecall_logs {
//     id                 Int       @id @default(autoincrement())
//     timestamp          DateTime? @default(now()) @db.Timestamp(6)
//     call_sid           String?   @db.VarChar(255)
//     call_status        String?   @db.VarChar(50)
//     call_from          String?   @db.VarChar(50)
//     call_to            String?   @db.VarChar(50)
//     direction          String?   @db.VarChar(50)
//     start_time         DateTime? @db.Timestamp(6)
//     end_time           DateTime? @db.Timestamp(6)
//     duration           Int?
//     recording_url      String?
//     hangup_cause       String?   @db.VarChar(100)
//     error_code         String?   @db.VarChar(50)
//     error_message      String?
//     full_callback_data Json?
//     created_at         DateTime? @default(now()) @db.Timestamp(6)
  
//     @@index([call_sid], map: "idx_singlecall_logs_call_sid")
//     @@index([timestamp], map: "idx_singlecall_logs_timestamp")
//   }
  
//   model singlecall_requests {
//     id            Int       @id @default(autoincrement())
//     timestamp     DateTime? @default(now()) @db.Timestamp(6)
//     initiated_to  String?   @db.VarChar(50)
//     status        String?   @db.VarChar(50)
//     sid           String?   @unique @db.VarChar(255)
//     duration      Int?
//     direction     String?   @db.VarChar(50)
//     recording_url String?
//     full_response Json?
//     created_at    DateTime? @default(now()) @db.Timestamp(6)
  
//     @@index([initiated_to], map: "idx_singlecall_requests_initiated_to")
//     @@index([sid], map: "idx_singlecall_requests_sid")
//     @@index([timestamp], map: "idx_singlecall_requests_timestamp")
//   }
  
//   model spickups {
//     id                Int       @id @default(autoincrement())
//     phone_number      String
//     pickup_status     String?
//     previous_template String?
//     next_template     String?
//     user_response     String?
//     updated_at        DateTime? @default(now()) @db.Timestamptz(6)
//   }
  
//   model template_tracking {
//     id               Int       @id @default(autoincrement())
//     phone_number     String
//     template_id      String
//     variables        Json?
//     checked          Boolean?  @default(false)
//     processed        Boolean?  @default(false)
//     created_at       DateTime? @default(now()) @db.Timestamptz(6)
//     date             DateTime? @db.Date
//     time             String?
//     checked_at       DateTime? @db.Timestamptz(6)
//     checked_date     DateTime? @db.Date
//     checked_time     String?
//     processed_at     DateTime? @db.Timestamptz(6)
//     processed_reason String?
//   }
  
//   enum Role {
//     USER
//     AGENT
//     ADMIN
//     SUPER_ADMIN
//   }
  
//   enum OnOff {
//     on
//     off
//   }
  
//   enum Status {
//     busy
//     available
//   }
  
//   model Agent {
//     id             String   @id
//     name           String
//     email          String   @unique
//     image_url      String?
//     role           Role
//     mobile_number  String
//     created_at     DateTime @default(now())
//     updated_at     DateTime @updatedAt
  
//     interakt       Interakt?
//     exotel         Exotel?
  
//     @@map("agents") // Table name: agents
//   }
  
//   model Interakt {
//     agent_id       String    @id
//     gone           OnOff
//     count          Int       @default(0)
//     total          Int       @default(0)
//     last_active_at DateTime?
  
//     agent          Agent     @relation(fields: [agent_id], references: [id], onDelete: Cascade)
  
//     @@map("interakt_agent") // Table name: interakt_agent
//   }
  
//   model Exotel {
//     agent_id           String    @id
//     incoming_available OnOff
//     outgoing_available OnOff
//     status             Status
//     total              Int       @default(0)
//     last_call_at       DateTime?
  
//     agent              Agent     @relation(fields: [agent_id], references: [id], onDelete: Cascade)
  
//     @@map("exotel_agent") // Table name: exotel_agent
//   }