-- CreateEnum
CREATE TYPE "report_status" AS ENUM ('BORRADOR', 'ENVIADO', 'APROBADO', 'RECHAZADO', 'CERRADO');

-- CreateEnum
CREATE TYPE "hour_type" AS ENUM ('ORDINARIA', 'NOCTURNA', 'EXTRA_DIURNA', 'EXTRA_NOCTURNA', 'DOMINICAL', 'FESTIVA', 'NOCTURNA_DOMINICAL', 'NOCTURNA_FESTIVA', 'EXTRA_DIURNA_DOMINICAL_FESTIVA', 'EXTRA_NOCTURNA_DOMINICAL_FESTIVA');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "employee_id" VARCHAR(50),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login" TIMESTAMP(3),
    "failed_login_attempts" INTEGER NOT NULL DEFAULT 0,
    "locked_until" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role_id" TEXT NOT NULL,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assigned_by" TEXT,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_hierarchy" (
    "id" TEXT NOT NULL,
    "director_id" TEXT NOT NULL,
    "employee_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_hierarchy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "centers_cost" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "centers_cost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "center_cost_id" TEXT NOT NULL,
    "start_date" DATE,
    "end_date" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "time_reports" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "report_date" DATE NOT NULL,
    "status" "report_status" NOT NULL DEFAULT 'BORRADOR',
    "total_hours" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "observations" TEXT,
    "approval_hash" VARCHAR(64),
    "approved_by" TEXT,
    "approved_at" TIMESTAMP(3),
    "approval_ip" VARCHAR(45),
    "rejected_by" TEXT,
    "rejected_at" TIMESTAMP(3),
    "rejection_reason" TEXT,
    "closed_by" TEXT,
    "closed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "time_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "time_report_details" (
    "id" TEXT NOT NULL,
    "time_report_id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "center_cost_id" TEXT NOT NULL,
    "hour_type" "hour_type" NOT NULL,
    "hours" DECIMAL(5,2) NOT NULL,
    "start_time" TIME,
    "end_time" TIME,
    "recargo_percentage" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "recargo_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "time_report_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approval_history" (
    "id" TEXT NOT NULL,
    "time_report_id" TEXT NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "performed_by" TEXT NOT NULL,
    "performed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip_address" VARCHAR(45),
    "comments" TEXT,
    "previous_status" "report_status",
    "new_status" "report_status",

    CONSTRAINT "approval_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "action" VARCHAR(100) NOT NULL,
    "entity_type" VARCHAR(50) NOT NULL,
    "entity_id" TEXT,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "old_values" JSONB,
    "new_values" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "labor_parameters" (
    "id" TEXT NOT NULL,
    "parameter_key" VARCHAR(100) NOT NULL,
    "parameter_value" DECIMAL(10,2) NOT NULL,
    "description" TEXT,
    "unit" VARCHAR(50),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "updated_by" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "labor_parameters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "holidays" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "is_national" BOOLEAN NOT NULL DEFAULT true,
    "year" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "holidays_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_employee_id_key" ON "users"("employee_id");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_employee_id_idx" ON "users"("employee_id");

-- CreateIndex
CREATE INDEX "users_is_active_idx" ON "users"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE INDEX "user_roles_user_id_idx" ON "user_roles"("user_id");

-- CreateIndex
CREATE INDEX "user_roles_role_id_idx" ON "user_roles"("role_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_roles_user_id_role_id_key" ON "user_roles"("user_id", "role_id");

-- CreateIndex
CREATE INDEX "user_hierarchy_director_id_idx" ON "user_hierarchy"("director_id");

-- CreateIndex
CREATE INDEX "user_hierarchy_employee_id_idx" ON "user_hierarchy"("employee_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_hierarchy_director_id_employee_id_key" ON "user_hierarchy"("director_id", "employee_id");

-- CreateIndex
CREATE UNIQUE INDEX "centers_cost_code_key" ON "centers_cost"("code");

-- CreateIndex
CREATE INDEX "centers_cost_code_idx" ON "centers_cost"("code");

-- CreateIndex
CREATE INDEX "centers_cost_is_active_idx" ON "centers_cost"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "projects_code_key" ON "projects"("code");

-- CreateIndex
CREATE INDEX "projects_code_idx" ON "projects"("code");

-- CreateIndex
CREATE INDEX "projects_center_cost_id_idx" ON "projects"("center_cost_id");

-- CreateIndex
CREATE INDEX "projects_is_active_idx" ON "projects"("is_active");

-- CreateIndex
CREATE INDEX "time_reports_user_id_idx" ON "time_reports"("user_id");

-- CreateIndex
CREATE INDEX "time_reports_report_date_idx" ON "time_reports"("report_date");

-- CreateIndex
CREATE INDEX "time_reports_status_idx" ON "time_reports"("status");

-- CreateIndex
CREATE INDEX "time_reports_approved_by_idx" ON "time_reports"("approved_by");

-- CreateIndex
CREATE INDEX "time_reports_created_at_idx" ON "time_reports"("created_at");

-- CreateIndex
CREATE INDEX "time_report_details_time_report_id_idx" ON "time_report_details"("time_report_id");

-- CreateIndex
CREATE INDEX "time_report_details_project_id_idx" ON "time_report_details"("project_id");

-- CreateIndex
CREATE INDEX "time_report_details_center_cost_id_idx" ON "time_report_details"("center_cost_id");

-- CreateIndex
CREATE INDEX "time_report_details_hour_type_idx" ON "time_report_details"("hour_type");

-- CreateIndex
CREATE INDEX "approval_history_time_report_id_idx" ON "approval_history"("time_report_id");

-- CreateIndex
CREATE INDEX "approval_history_performed_by_idx" ON "approval_history"("performed_by");

-- CreateIndex
CREATE INDEX "approval_history_performed_at_idx" ON "approval_history"("performed_at");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_idx" ON "audit_logs"("user_id");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_idx" ON "audit_logs"("entity_type");

-- CreateIndex
CREATE INDEX "audit_logs_entity_id_idx" ON "audit_logs"("entity_id");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");

-- CreateIndex
CREATE UNIQUE INDEX "labor_parameters_parameter_key_key" ON "labor_parameters"("parameter_key");

-- CreateIndex
CREATE INDEX "labor_parameters_parameter_key_idx" ON "labor_parameters"("parameter_key");

-- CreateIndex
CREATE INDEX "labor_parameters_is_active_idx" ON "labor_parameters"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "holidays_date_key" ON "holidays"("date");

-- CreateIndex
CREATE INDEX "holidays_date_idx" ON "holidays"("date");

-- CreateIndex
CREATE INDEX "holidays_year_idx" ON "holidays"("year");

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_hierarchy" ADD CONSTRAINT "user_hierarchy_director_id_fkey" FOREIGN KEY ("director_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_hierarchy" ADD CONSTRAINT "user_hierarchy_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_center_cost_id_fkey" FOREIGN KEY ("center_cost_id") REFERENCES "centers_cost"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "time_reports" ADD CONSTRAINT "time_reports_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "time_report_details" ADD CONSTRAINT "time_report_details_time_report_id_fkey" FOREIGN KEY ("time_report_id") REFERENCES "time_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "time_report_details" ADD CONSTRAINT "time_report_details_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "time_report_details" ADD CONSTRAINT "time_report_details_center_cost_id_fkey" FOREIGN KEY ("center_cost_id") REFERENCES "centers_cost"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_history" ADD CONSTRAINT "approval_history_time_report_id_fkey" FOREIGN KEY ("time_report_id") REFERENCES "time_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_history" ADD CONSTRAINT "approval_history_performed_by_fkey" FOREIGN KEY ("performed_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
