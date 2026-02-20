-- =====================================================
-- Sistema de Reporte de Tiempo - Esquema de Base de Datos
-- PostgreSQL 15+
-- Versión: 1.0
-- Fecha: Enero 2026
-- =====================================================

-- Extensiones
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- TABLAS DE USUARIOS Y ROLES
-- =====================================================

-- Tabla de usuarios
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    employee_id VARCHAR(50) UNIQUE,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_employee_id ON users(employee_id);
CREATE INDEX idx_users_is_active ON users(is_active);

-- Tabla de roles
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Roles por defecto
INSERT INTO roles (name, description) VALUES
('PROFESIONAL', 'Empleado que reporta tiempo'),
('DIRECTOR', 'Director de área que aprueba reportes'),
('CONTABILIDAD', 'Personal de contabilidad que consolida'),
('ADMINISTRADOR', 'Administrador del sistema');

-- Tabla de asignación de roles a usuarios
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by UUID REFERENCES users(id),
    UNIQUE(user_id, role_id)
);

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(role_id);

-- Tabla de jerarquía (director -> empleados)
CREATE TABLE user_hierarchy (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    director_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(director_id, employee_id)
);

CREATE INDEX idx_user_hierarchy_director ON user_hierarchy(director_id);
CREATE INDEX idx_user_hierarchy_employee ON user_hierarchy(employee_id);

-- =====================================================
-- TABLAS DE ESTRUCTURA ORGANIZACIONAL
-- =====================================================

-- Tabla de centros de costo
CREATE TABLE centers_cost (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_centers_cost_code ON centers_cost(code);
CREATE INDEX idx_centers_cost_is_active ON centers_cost(is_active);

-- Tabla de proyectos
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    center_cost_id UUID NOT NULL REFERENCES centers_cost(id),
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_projects_code ON projects(code);
CREATE INDEX idx_projects_center_cost ON projects(center_cost_id);
CREATE INDEX idx_projects_is_active ON projects(is_active);

-- =====================================================
-- TABLAS DE REPORTES DE TIEMPO
-- =====================================================

-- Estados del reporte
CREATE TYPE report_status AS ENUM (
    'BORRADOR',
    'ENVIADO',
    'APROBADO',
    'RECHAZADO',
    'CERRADO'
);

-- Tipos de hora (actualizado Ley 2466/2025)
CREATE TYPE hour_type AS ENUM (
    'ORDINARIA',
    'NOCTURNA',
    'EXTRA_DIURNA',
    'EXTRA_NOCTURNA',
    'DOMINICAL',
    'FESTIVA',
    'NOCTURNA_DOMINICAL',
    'NOCTURNA_FESTIVA',
    'EXTRA_DIURNA_DOMINICAL_FESTIVA',
    'EXTRA_NOCTURNA_DOMINICAL_FESTIVA'
);

-- Tabla principal de reportes de tiempo
CREATE TABLE time_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    report_date DATE NOT NULL,
    status report_status DEFAULT 'BORRADOR',
    total_hours DECIMAL(5,2) DEFAULT 0,
    observations TEXT,
    approval_hash VARCHAR(64), -- SHA-256 hash cuando se aprueba
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    approval_ip VARCHAR(45),
    rejected_by UUID REFERENCES users(id),
    rejected_at TIMESTAMP,
    rejection_reason TEXT,
    closed_by UUID REFERENCES users(id),
    closed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_date_status UNIQUE(user_id, report_date, status) 
        DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX idx_time_reports_user_id ON time_reports(user_id);
CREATE INDEX idx_time_reports_report_date ON time_reports(report_date);
CREATE INDEX idx_time_reports_status ON time_reports(status);
CREATE INDEX idx_time_reports_approved_by ON time_reports(approved_by);
CREATE INDEX idx_time_reports_created_at ON time_reports(created_at);

-- Tabla de detalle de horas por reporte
CREATE TABLE time_report_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    time_report_id UUID NOT NULL REFERENCES time_reports(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id),
    center_cost_id UUID NOT NULL REFERENCES centers_cost(id),
    hour_type hour_type NOT NULL,
    hours DECIMAL(5,2) NOT NULL CHECK (hours > 0),
    start_time TIME,
    end_time TIME,
    recargo_percentage DECIMAL(5,2) DEFAULT 0,
    recargo_amount DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_time_report_details_report_id ON time_report_details(time_report_id);
CREATE INDEX idx_time_report_details_project_id ON time_report_details(project_id);
CREATE INDEX idx_time_report_details_center_cost ON time_report_details(center_cost_id);
CREATE INDEX idx_time_report_details_hour_type ON time_report_details(hour_type);

-- =====================================================
-- TABLAS DE APROBACIÓN Y AUDITORÍA
-- =====================================================

-- Tabla de historial de aprobaciones
CREATE TABLE approval_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    time_report_id UUID NOT NULL REFERENCES time_reports(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- 'APPROVED', 'REJECTED', 'RETURNED'
    performed_by UUID NOT NULL REFERENCES users(id),
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    comments TEXT,
    previous_status report_status,
    new_status report_status
);

CREATE INDEX idx_approval_history_report_id ON approval_history(time_report_id);
CREATE INDEX idx_approval_history_performed_by ON approval_history(performed_by);
CREATE INDEX idx_approval_history_performed_at ON approval_history(performed_at);

-- Tabla de logs de auditoría
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    ip_address VARCHAR(45),
    user_agent TEXT,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_entity_id ON audit_logs(entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- =====================================================
-- TABLAS DE PARÁMETROS Y CONFIGURACIÓN
-- =====================================================

-- Tabla de parámetros laborales
CREATE TABLE labor_parameters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parameter_key VARCHAR(100) UNIQUE NOT NULL,
    parameter_value DECIMAL(10,2) NOT NULL,
    description TEXT,
    unit VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Parámetros por defecto (Colombia 2026 - Ley 2466/2025 y Ley 2101/2021)
-- NOTA: Para julio 2026 MAX_WEEKLY_HOURS debe actualizarse a 42.00 (Ley 2101/2021)
INSERT INTO labor_parameters (parameter_key, parameter_value, description, unit) VALUES
('MAX_DAILY_HOURS', 8.00, 'Jornada máxima diaria (horas ordinarias)', 'horas'),
('MAX_WEEKLY_HOURS', 44.00, 'Jornada máxima semanal (Ley 2101/2021 - hasta Jul 2026, luego 42h)', 'horas'),
('MAX_DAILY_OVERTIME', 2.00, 'Máximo horas extras diarias', 'horas'),
('MAX_WEEKLY_OVERTIME', 12.00, 'Máximo horas extras semanales', 'horas'),
('RECARGO_NOCTURNO', 35.00, 'Recargo trabajo nocturno 19:00-06:00 (Ley 2466/2025)', 'porcentaje'),
('RECARGO_DOMINICAL', 80.00, 'Recargo trabajo dominical diurno Ene-Jun 2026 (Ley 2466/2025, 90% desde Jul)', 'porcentaje'),
('RECARGO_FESTIVO', 80.00, 'Recargo trabajo festivo diurno Ene-Jun 2026 (Ley 2466/2025, 90% desde Jul)', 'porcentaje'),
('RECARGO_NOCTURNO_DOMINICAL', 115.00, 'Recargo nocturno + dominical (35%+80%) Ene-Jun 2026', 'porcentaje'),
('RECARGO_NOCTURNO_FESTIVO', 115.00, 'Recargo nocturno + festivo (35%+80%) Ene-Jun 2026', 'porcentaje'),
('RECARGO_EXTRA_DIURNA', 25.00, 'Recargo hora extra diurna', 'porcentaje'),
('RECARGO_EXTRA_NOCTURNA', 75.00, 'Recargo hora extra nocturna', 'porcentaje'),
('RECARGO_EXTRA_DIURNA_DOMINICAL_FESTIVA', 105.00, 'Recargo extra diurna dom/fest (25%+80%) Ene-Jun 2026', 'porcentaje'),
('RECARGO_EXTRA_NOCTURNA_DOMINICAL_FESTIVA', 155.00, 'Recargo extra nocturna dom/fest (75%+80%) Ene-Jun 2026', 'porcentaje'),
('NIGHT_SHIFT_START', 19.00, 'Inicio trabajo nocturno 7PM (Ley 2466/2025)', 'hora'),
('NIGHT_SHIFT_END', 6.00, 'Fin trabajo nocturno 6AM', 'hora');

CREATE INDEX idx_labor_parameters_key ON labor_parameters(parameter_key);
CREATE INDEX idx_labor_parameters_is_active ON labor_parameters(is_active);

-- Tabla de días festivos (Colombia)
CREATE TABLE holidays (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    is_national BOOLEAN DEFAULT true,
    year INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_holidays_date ON holidays(date);
CREATE INDEX idx_holidays_year ON holidays(year);

-- =====================================================
-- FUNCIONES Y TRIGGERS
-- =====================================================

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a tablas relevantes
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_centers_cost_updated_at BEFORE UPDATE ON centers_cost
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_time_reports_updated_at BEFORE UPDATE ON time_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_time_report_details_updated_at BEFORE UPDATE ON time_report_details
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para registrar cambios en reportes
-- FIX: Se usaba NEW.updated_by que no existe en time_reports; se usa NEW.user_id
CREATE OR REPLACE FUNCTION audit_time_reports_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'UPDATE') THEN
        INSERT INTO audit_logs (
            user_id,
            action,
            entity_type,
            entity_id,
            old_values,
            new_values
        ) VALUES (
            COALESCE(NEW.approved_by, NEW.rejected_by, NEW.closed_by, NEW.user_id),
            'UPDATE',
            'time_reports',
            NEW.id,
            row_to_json(OLD),
            row_to_json(NEW)
        );
        RETURN NEW;
    ELSIF (TG_OP = 'INSERT') THEN
        INSERT INTO audit_logs (
            user_id,
            action,
            entity_type,
            entity_id,
            new_values
        ) VALUES (
            NEW.user_id,
            'INSERT',
            'time_reports',
            NEW.id,
            row_to_json(NEW)
        );
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_time_reports_trigger
    AFTER INSERT OR UPDATE ON time_reports
    FOR EACH ROW EXECUTE FUNCTION audit_time_reports_changes();

-- Función para prevenir edición de reportes aprobados
-- FIX: Permite transiciones legítimas de estado (ENVIADO→APROBADO, APROBADO→CERRADO)
-- pero bloquea ediciones a campos de datos en reportes ya aprobados/cerrados
CREATE OR REPLACE FUNCTION prevent_approved_edits()
RETURNS TRIGGER AS $$
BEGIN
    -- Permitir cambio ENVIADO→APROBADO (acto de aprobar)
    IF OLD.status = 'ENVIADO' AND NEW.status = 'APROBADO' THEN
        RETURN NEW;
    END IF;
    -- Permitir cambio APROBADO→CERRADO (contabilidad cierra)
    IF OLD.status = 'APROBADO' AND NEW.status = 'CERRADO' THEN
        RETURN NEW;
    END IF;
    -- Bloquear cualquier otra modificación si ya está APROBADO o CERRADO
    IF OLD.status = 'APROBADO' OR OLD.status = 'CERRADO' THEN
        RAISE EXCEPTION 'No se puede modificar un reporte aprobado o cerrado';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_approved_edits_trigger
    BEFORE UPDATE ON time_reports
    FOR EACH ROW EXECUTE FUNCTION prevent_approved_edits();

-- Función para generar hash de aprobación
CREATE OR REPLACE FUNCTION generate_approval_hash(report_id UUID)
RETURNS VARCHAR(64) AS $$
DECLARE
    report_data TEXT;
    hash_value VARCHAR(64);
BEGIN
    SELECT CONCAT(
        id::TEXT,
        user_id::TEXT,
        report_date::TEXT,
        status,
        COALESCE(approved_by::TEXT, ''),
        EXTRACT(EPOCH FROM approved_at)::TEXT
    ) INTO report_data
    FROM time_reports
    WHERE id = report_id;
    
    hash_value := encode(digest(report_data, 'sha256'), 'hex');
    RETURN hash_value;
END;
$$ LANGUAGE plpgsql;

-- Función para registrar aprobación
CREATE OR REPLACE FUNCTION register_approval()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'APROBADO' AND OLD.status != 'APROBADO' THEN
        -- Generar hash
        NEW.approval_hash := generate_approval_hash(NEW.id);
        NEW.approved_at := CURRENT_TIMESTAMP;
        
        -- Registrar en historial
        INSERT INTO approval_history (
            time_report_id,
            action,
            performed_by,
            ip_address,
            previous_status,
            new_status
        ) VALUES (
            NEW.id,
            'APPROVED',
            NEW.approved_by,
            NEW.approval_ip,
            OLD.status,
            NEW.status
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER register_approval_trigger
    BEFORE UPDATE ON time_reports
    FOR EACH ROW EXECUTE FUNCTION register_approval();

-- =====================================================
-- VISTAS ÚTILES
-- =====================================================

-- Vista de reportes pendientes de aprobación
CREATE VIEW pending_approvals AS
SELECT 
    tr.id,
    tr.user_id,
    u.first_name || ' ' || u.last_name AS employee_name,
    tr.report_date,
    tr.total_hours,
    tr.status,
    tr.created_at,
    d.director_id
FROM time_reports tr
JOIN users u ON tr.user_id = u.id
JOIN user_hierarchy d ON tr.user_id = d.employee_id
WHERE tr.status = 'ENVIADO';

-- Vista de consolidación por centro de costo
CREATE VIEW consolidation_by_center_cost AS
SELECT 
    cc.id AS center_cost_id,
    cc.code AS center_cost_code,
    cc.name AS center_cost_name,
    trd.hour_type,
    SUM(trd.hours) AS total_hours,
    SUM(trd.recargo_amount) AS total_recargos,
    DATE_TRUNC('month', tr.report_date) AS period
FROM time_report_details trd
JOIN time_reports tr ON trd.time_report_id = tr.id
JOIN centers_cost cc ON trd.center_cost_id = cc.id
WHERE tr.status = 'APROBADO'
GROUP BY cc.id, cc.code, cc.name, trd.hour_type, DATE_TRUNC('month', tr.report_date);

-- Vista de consolidación por proyecto
CREATE VIEW consolidation_by_project AS
SELECT 
    p.id AS project_id,
    p.code AS project_code,
    p.name AS project_name,
    trd.hour_type,
    SUM(trd.hours) AS total_hours,
    SUM(trd.recargo_amount) AS total_recargos,
    DATE_TRUNC('month', tr.report_date) AS period
FROM time_report_details trd
JOIN time_reports tr ON trd.time_report_id = tr.id
JOIN projects p ON trd.project_id = p.id
WHERE tr.status = 'APROBADO'
GROUP BY p.id, p.code, p.name, trd.hour_type, DATE_TRUNC('month', tr.report_date);

-- =====================================================
-- FESTIVOS COLOMBIA 2026 (18 días oficiales)
-- =====================================================

INSERT INTO holidays (date, name, is_national, year) VALUES
('2026-01-01', 'Año Nuevo', true, 2026),
('2026-01-12', 'Día de los Reyes Magos (trasladado)', true, 2026),
('2026-03-23', 'Día de San José (trasladado)', true, 2026),
('2026-04-02', 'Jueves Santo', true, 2026),
('2026-04-03', 'Viernes Santo', true, 2026),
('2026-05-01', 'Día del Trabajo', true, 2026),
('2026-05-18', 'Ascensión del Señor (trasladado)', true, 2026),
('2026-06-08', 'Corpus Christi (trasladado)', true, 2026),
('2026-06-15', 'Sagrado Corazón de Jesús (trasladado)', true, 2026),
('2026-06-29', 'San Pedro y San Pablo (trasladado)', true, 2026),
('2026-07-20', 'Día de la Independencia', true, 2026),
('2026-08-07', 'Batalla de Boyacá', true, 2026),
('2026-08-17', 'Asunción de la Virgen (trasladado)', true, 2026),
('2026-10-12', 'Día de la Diversidad Étnica y Cultural (trasladado)', true, 2026),
('2026-11-02', 'Todos los Santos (trasladado)', true, 2026),
('2026-11-16', 'Independencia de Cartagena (trasladado)', true, 2026),
('2026-12-08', 'Inmaculada Concepción', true, 2026),
('2026-12-25', 'Navidad', true, 2026);

-- =====================================================
-- COMENTARIOS
-- =====================================================

COMMENT ON TABLE users IS 'Usuarios del sistema';
COMMENT ON TABLE roles IS 'Roles del sistema (PROFESIONAL, DIRECTOR, CONTABILIDAD, ADMINISTRADOR)';
COMMENT ON TABLE time_reports IS 'Reportes de tiempo de empleados';
COMMENT ON TABLE time_report_details IS 'Detalle de horas por reporte';
COMMENT ON TABLE approval_history IS 'Historial de aprobaciones y rechazos';
COMMENT ON TABLE audit_logs IS 'Logs de auditoría de todas las operaciones';
COMMENT ON TABLE labor_parameters IS 'Parámetros laborales configurables (Colombia 2026 - Ley 2466/2025)';
COMMENT ON TABLE holidays IS 'Días festivos oficiales de Colombia';
