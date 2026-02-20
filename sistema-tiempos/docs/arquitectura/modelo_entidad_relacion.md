# Modelo Entidad-Relación - Sistema de Reporte de Tiempo
## Diseño Detallado de Base de Datos

---

## 1. INTRODUCCIÓN

Este documento describe el modelo entidad-relación completo del Sistema Empresarial de Reporte de Tiempo, incluyendo todas las tablas, relaciones, índices, triggers y restricciones.

---

## 2. DIAGRAMA ENTIDAD-RELACIÓN

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   users     │─────────│  user_roles  │─────────│    roles     │
│             │         │              │         │              │
│ - id        │         │ - user_id    │         │ - id         │
│ - email     │         │ - role_id    │         │ - name       │
│ - password  │         │ - assigned_at│         │ - description│
│ - first_name│         └──────────────┘         └─────────────┘
│ - last_name │
│ - employee_id│
│ - is_active │
└──────┬──────┘
       │
       │ 1:N
       │
       ├─────────────────────────────────────┐
       │                                     │
       │                                     │
┌──────▼──────────┐              ┌──────────▼──────────┐
│ time_reports    │              │ user_hierarchy      │
│                 │              │                     │
│ - id            │              │ - director_id       │
│ - user_id       │              │ - employee_id       │
│ - report_date   │              │ - created_at        │
│ - status        │              └─────────────────────┘
│ - total_hours   │
│ - observations  │
│ - approval_hash │
│ - approved_by   │
│ - approved_at   │
│ - approval_ip   │
└──────┬──────────┘
       │
       │ 1:N
       │
┌──────▼──────────────────┐
│ time_report_details      │
│                          │
│ - id                     │
│ - time_report_id         │
│ - project_id             │
│ - center_cost_id         │
│ - hour_type              │
│ - hours                  │
│ - start_time             │
│ - end_time               │
│ - recargo_percentage     │
│ - recargo_amount         │
└──────┬──────────┬────────┘
       │          │
       │ N:1      │ N:1
       │          │
┌──────▼──────┐  ┌▼──────────────┐
│  projects   │  │ centers_cost   │
│             │  │                │
│ - id        │  │ - id           │
│ - code      │  │ - code         │
│ - name      │  │ - name         │
│ - center_   │  │ - description  │
│   cost_id   │  │ - is_active    │
│ - start_date│  └────────────────┘
│ - end_date  │
│ - is_active │
└─────────────┘

┌──────────────────┐
│ approval_history │
│                  │
│ - id             │
│ - time_report_id │
│ - action         │
│ - performed_by   │
│ - performed_at   │
│ - ip_address     │
│ - comments       │
│ - previous_status│
│ - new_status     │
└──────────────────┘

┌──────────────┐
│ audit_logs   │
│              │
│ - id         │
│ - user_id    │
│ - action     │
│ - entity_type│
│ - entity_id  │
│ - ip_address  │
│ - old_values │
│ - new_values │
│ - created_at │
└──────────────┘

┌──────────────────┐
│ labor_parameters │
│                  │
│ - id             │
│ - parameter_key  │
│ - parameter_value│
│ - description    │
│ - unit           │
│ - is_active      │
│ - updated_by     │
└──────────────────┘

┌──────────┐
│ holidays │
│          │
│ - id     │
│ - date   │
│ - name   │
│ - is_    │
│   national│
│ - year   │
└──────────┘
```

---

## 3. DESCRIPCIÓN DETALLADA DE ENTIDADES

### 3.1 users (Usuarios)

**Descripción**: Almacena información de todos los usuarios del sistema (empleados, directores, contadores, administradores).

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Email del usuario (usado para login) |
| `password_hash` | VARCHAR(255) | NOT NULL | Hash de contraseña (bcrypt) |
| `first_name` | VARCHAR(100) | NOT NULL | Nombre |
| `last_name` | VARCHAR(100) | NOT NULL | Apellidos |
| `employee_id` | VARCHAR(50) | UNIQUE, NULLABLE | Código de empleado |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT true | Estado activo/inactivo |
| `last_login` | TIMESTAMP | NULLABLE | Último inicio de sesión |
| `failed_login_attempts` | INTEGER | NOT NULL, DEFAULT 0 | Intentos fallidos de login |
| `locked_until` | TIMESTAMP | NULLABLE | Fecha hasta la cual está bloqueado |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de última actualización |

**Índices**:
- `idx_users_email` ON `email`
- `idx_users_employee_id` ON `employee_id`
- `idx_users_is_active` ON `is_active`

**Relaciones**:
- 1:N con `user_roles`
- 1:N con `time_reports`
- 1:N con `user_hierarchy` (como director)
- 1:N con `user_hierarchy` (como empleado)
- 1:N con `approval_history`
- 1:N con `audit_logs`

---

### 3.2 roles (Roles)

**Descripción**: Define los roles del sistema (PROFESIONAL, DIRECTOR, CONTABILIDAD, ADMINISTRADOR).

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `name` | VARCHAR(50) | UNIQUE, NOT NULL | Nombre del rol |
| `description` | TEXT | NULLABLE | Descripción del rol |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |

**Valores Esperados**:
- `PROFESIONAL`: Empleado que reporta tiempo
- `DIRECTOR`: Director que aprueba reportes
- `CONTABILIDAD`: Contador que consolida
- `ADMINISTRADOR`: Administrador del sistema

**Relaciones**:
- 1:N con `user_roles`

---

### 3.3 user_roles (Roles de Usuario)

**Descripción**: Tabla de relación muchos-a-muchos entre usuarios y roles.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `user_id` | UUID | NOT NULL, FK → users.id | Usuario |
| `role_id` | UUID | NOT NULL, FK → roles.id | Rol |
| `assigned_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de asignación |
| `assigned_by` | VARCHAR(255) | NULLABLE | Usuario que asignó el rol |

**Restricciones**:
- UNIQUE(`user_id`, `role_id`): Un usuario no puede tener el mismo rol duplicado

**Índices**:
- `idx_user_roles_user_id` ON `user_id`
- `idx_user_roles_role_id` ON `role_id`

---

### 3.4 user_hierarchy (Jerarquía Usuario)

**Descripción**: Define la relación director-empleado para el flujo de aprobación.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `director_id` | UUID | NOT NULL, FK → users.id | Director |
| `employee_id` | UUID | NOT NULL, FK → users.id | Empleado |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |

**Restricciones**:
- UNIQUE(`director_id`, `employee_id`): Un empleado solo puede tener un director
- CHECK(`director_id` != `employee_id`): Un usuario no puede ser su propio director

**Índices**:
- `idx_user_hierarchy_director_id` ON `director_id`
- `idx_user_hierarchy_employee_id` ON `employee_id`

---

### 3.5 centers_cost (Centros de Costo)

**Descripción**: Centros de costo para imputación contable.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `code` | VARCHAR(50) | UNIQUE, NOT NULL | Código del centro de costo |
| `name` | VARCHAR(255) | NOT NULL | Nombre del centro de costo |
| `description` | TEXT | NULLABLE | Descripción |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT true | Estado activo/inactivo |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de última actualización |

**Índices**:
- `idx_centers_cost_code` ON `code`
- `idx_centers_cost_is_active` ON `is_active`

**Relaciones**:
- 1:N con `projects`
- 1:N con `time_report_details`

---

### 3.6 projects (Proyectos)

**Descripción**: Proyectos en los que trabajan los empleados.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `code` | VARCHAR(50) | UNIQUE, NOT NULL | Código del proyecto |
| `name` | VARCHAR(255) | NOT NULL | Nombre del proyecto |
| `description` | TEXT | NULLABLE | Descripción |
| `center_cost_id` | UUID | NOT NULL, FK → centers_cost.id | Centro de costo asociado |
| `start_date` | DATE | NULLABLE | Fecha de inicio |
| `end_date` | DATE | NULLABLE | Fecha de fin |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT true | Estado activo/inactivo |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de última actualización |

**Restricciones**:
- CHECK(`end_date` IS NULL OR `end_date` >= `start_date`): Fecha de fin debe ser posterior a inicio

**Índices**:
- `idx_projects_code` ON `code`
- `idx_projects_center_cost_id` ON `center_cost_id`
- `idx_projects_is_active` ON `is_active`

**Relaciones**:
- N:1 con `centers_cost`
- 1:N con `time_report_details`

---

### 3.7 time_reports (Reportes de Tiempo)

**Descripción**: Reportes principales de tiempo trabajado.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `user_id` | UUID | NOT NULL, FK → users.id | Empleado que reporta |
| `report_date` | DATE | NOT NULL | Fecha del reporte |
| `status` | ENUM | NOT NULL, DEFAULT 'BORRADOR' | Estado del reporte |
| `total_hours` | DECIMAL(5,2) | NOT NULL, DEFAULT 0 | Total de horas del reporte |
| `observations` | TEXT | NULLABLE | Observaciones del empleado |
| `approval_hash` | VARCHAR(64) | NULLABLE | Hash SHA-256 cuando se aprueba |
| `approved_by` | UUID | NULLABLE, FK → users.id | Usuario que aprobó |
| `approved_at` | TIMESTAMP | NULLABLE | Fecha y hora de aprobación |
| `approval_ip` | VARCHAR(45) | NULLABLE | IP desde donde se aprobó |
| `rejected_by` | UUID | NULLABLE, FK → users.id | Usuario que rechazó |
| `rejected_at` | TIMESTAMP | NULLABLE | Fecha y hora de rechazo |
| `rejection_reason` | TEXT | NULLABLE | Motivo de rechazo |
| `closed_by` | UUID | NULLABLE, FK → users.id | Usuario que cerró (contabilidad) |
| `closed_at` | TIMESTAMP | NULLABLE | Fecha y hora de cierre |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de última actualización |

**Valores de `status`**:
- `BORRADOR`: Reporte en edición
- `ENVIADO`: Enviado a aprobación
- `APROBADO`: Aprobado por director
- `RECHAZADO`: Rechazado por director
- `CERRADO`: Procesado por contabilidad

**Restricciones**:
- CHECK(`status` IN ('BORRADOR', 'ENVIADO', 'APROBADO', 'RECHAZADO', 'CERRADO'))
- CHECK(`approved_by` IS NULL OR `status` = 'APROBADO'): Solo aprobados tienen aprobador
- CHECK(`rejected_by` IS NULL OR `status` = 'RECHAZADO'): Solo rechazados tienen rechazador

**Índices**:
- `idx_time_reports_user_id` ON `user_id`
- `idx_time_reports_report_date` ON `report_date`
- `idx_time_reports_status` ON `status`
- `idx_time_reports_approved_by` ON `approved_by`
- `idx_time_reports_created_at` ON `created_at`

**Relaciones**:
- N:1 con `users`
- 1:N con `time_report_details`
- 1:N con `approval_history`

---

### 3.8 time_report_details (Detalle de Horas)

**Descripción**: Detalle de horas trabajadas por reporte.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `time_report_id` | UUID | NOT NULL, FK → time_reports.id | Reporte padre |
| `project_id` | UUID | NOT NULL, FK → projects.id | Proyecto |
| `center_cost_id` | UUID | NOT NULL, FK → centers_cost.id | Centro de costo |
| `hour_type` | ENUM | NOT NULL | Tipo de hora |
| `hours` | DECIMAL(5,2) | NOT NULL | Cantidad de horas |
| `start_time` | TIME | NULLABLE | Hora de inicio |
| `end_time` | TIME | NULLABLE | Hora de fin |
| `recargo_percentage` | DECIMAL(5,2) | NOT NULL, DEFAULT 0 | Porcentaje de recargo |
| `recargo_amount` | DECIMAL(10,2) | NOT NULL, DEFAULT 0 | Monto de recargo |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de última actualización |

**Valores de `hour_type`**:
- `ORDINARIA`: Hora ordinaria
- `EXTRA_DIURNA`: Hora extra diurna
- `EXTRA_NOCTURNA`: Hora extra nocturna
- `DOMINICAL`: Hora dominical
- `FESTIVA`: Hora festiva
- `EXTRA_DOMINICAL_FESTIVA`: Hora extra dominical/festiva

**Restricciones**:
- CHECK(`hours` > 0): Las horas deben ser positivas
- CHECK(`end_time` IS NULL OR `start_time` IS NULL OR `end_time` > `start_time`): Hora fin debe ser posterior a inicio

**Índices**:
- `idx_time_report_details_time_report_id` ON `time_report_id`
- `idx_time_report_details_project_id` ON `project_id`
- `idx_time_report_details_center_cost_id` ON `center_cost_id`
- `idx_time_report_details_hour_type` ON `hour_type`

**Relaciones**:
- N:1 con `time_reports`
- N:1 con `projects`
- N:1 con `centers_cost`

---

### 3.9 approval_history (Historial de Aprobaciones)

**Descripción**: Registro completo de todas las acciones de aprobación.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `time_report_id` | UUID | NOT NULL, FK → time_reports.id | Reporte |
| `action` | VARCHAR(50) | NOT NULL | Acción realizada |
| `performed_by` | UUID | NOT NULL, FK → users.id | Usuario que realizó la acción |
| `performed_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha y hora |
| `ip_address` | VARCHAR(45) | NULLABLE | IP desde donde se realizó |
| `comments` | TEXT | NULLABLE | Comentarios |
| `previous_status` | ENUM | NULLABLE | Estado anterior |
| `new_status` | ENUM | NULLABLE | Estado nuevo |

**Valores de `action`**:
- `ENVIADO`: Reporte enviado a aprobación
- `APROBADO`: Reporte aprobado
- `RECHAZADO`: Reporte rechazado
- `DEVUELTO`: Reporte devuelto para corrección
- `CERRADO`: Reporte cerrado por contabilidad

**Índices**:
- `idx_approval_history_time_report_id` ON `time_report_id`
- `idx_approval_history_performed_by` ON `performed_by`
- `idx_approval_history_performed_at` ON `performed_at`

**Relaciones**:
- N:1 con `time_reports`
- N:1 con `users`

---

### 3.10 audit_logs (Logs de Auditoría)

**Descripción**: Registro de todas las operaciones del sistema.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `user_id` | UUID | NULLABLE, FK → users.id | Usuario (NULL si es sistema) |
| `action` | VARCHAR(100) | NOT NULL | Acción realizada |
| `entity_type` | VARCHAR(50) | NOT NULL | Tipo de entidad |
| `entity_id` | VARCHAR(255) | NULLABLE | ID de la entidad |
| `ip_address` | VARCHAR(45) | NULLABLE | IP desde donde se realizó |
| `user_agent` | TEXT | NULLABLE | User agent del navegador |
| `old_values` | JSONB | NULLABLE | Valores anteriores |
| `new_values` | JSONB | NULLABLE | Valores nuevos |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha y hora |

**Índices**:
- `idx_audit_logs_user_id` ON `user_id`
- `idx_audit_logs_entity_type` ON `entity_type`
- `idx_audit_logs_entity_id` ON `entity_id`
- `idx_audit_logs_created_at` ON `created_at`
- `idx_audit_logs_action` ON `action`

**Relaciones**:
- N:1 con `users` (opcional)

---

### 3.11 labor_parameters (Parámetros Laborales)

**Descripción**: Parámetros configurables para cálculos laborales.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `parameter_key` | VARCHAR(100) | UNIQUE, NOT NULL | Clave del parámetro |
| `parameter_value` | DECIMAL(10,2) | NOT NULL | Valor del parámetro |
| `description` | TEXT | NULLABLE | Descripción |
| `unit` | VARCHAR(50) | NULLABLE | Unidad (%, horas, etc.) |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT true | Estado activo/inactivo |
| `updated_by` | VARCHAR(255) | NULLABLE | Usuario que actualizó |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de última actualización |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |

**Parámetros Esperados**:
- `MAX_DAILY_HOURS`: 8.00 (horas)
- `MAX_WEEKLY_HOURS`: 48.00 (horas)
- `MAX_DAILY_OVERTIME`: 2.00 (horas)
- `MAX_WEEKLY_OVERTIME`: 12.00 (horas)
- `NIGHT_SHIFT_START`: 22.00 (hora)
- `NIGHT_SHIFT_END`: 6.00 (hora)
- `RECARGO_NOCTURNO`: 35.00 (%)
- `RECARGO_DOMINICAL`: 75.00 (%)
- `RECARGO_FESTIVO`: 75.00 (%)
- `HORA_EXTRA_DIURNA`: 25.00 (%)
- `HORA_EXTRA_NOCTURNA`: 75.00 (%)
- `HORA_EXTRA_DOMINICAL_FESTIVA`: 100.00 (%)

**Índices**:
- `idx_labor_parameters_parameter_key` ON `parameter_key`
- `idx_labor_parameters_is_active` ON `is_active`

---

### 3.12 holidays (Festivos)

**Descripción**: Días festivos para cálculo de recargos.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Identificador único |
| `date` | DATE | UNIQUE, NOT NULL | Fecha del festivo |
| `name` | VARCHAR(255) | NOT NULL | Nombre del festivo |
| `is_national` | BOOLEAN | NOT NULL, DEFAULT true | Si es festivo nacional |
| `year` | INTEGER | NULLABLE | Año específico (NULL = todos los años) |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Fecha de creación |

**Índices**:
- `idx_holidays_date` ON `date`
- `idx_holidays_year` ON `year`

---

## 4. TRIGGERS Y FUNCIONES

### 4.1 Trigger: Actualizar Total de Horas

**Función**: Actualizar automáticamente `total_hours` en `time_reports` cuando se modifica `time_report_details`.

```sql
CREATE OR REPLACE FUNCTION update_time_report_total_hours()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE time_reports
    SET total_hours = (
        SELECT COALESCE(SUM(hours), 0)
        FROM time_report_details
        WHERE time_report_id = COALESCE(NEW.time_report_id, OLD.time_report_id)
    )
    WHERE id = COALESCE(NEW.time_report_id, OLD.time_report_id);
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_total_hours
AFTER INSERT OR UPDATE OR DELETE ON time_report_details
FOR EACH ROW
EXECUTE FUNCTION update_time_report_total_hours();
```

### 4.2 Trigger: Auditoría de Cambios en Reportes

**Función**: Registrar cambios en `time_reports` en `audit_logs`.

```sql
CREATE OR REPLACE FUNCTION audit_time_reports_changes()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        old_values,
        new_values,
        created_at
    ) VALUES (
        current_setting('app.current_user_id', true)::uuid,
        TG_OP,
        'time_reports',
        NEW.id::text,
        row_to_json(OLD),
        row_to_json(NEW),
        NOW()
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_audit_time_reports
AFTER UPDATE ON time_reports
FOR EACH ROW
EXECUTE FUNCTION audit_time_reports_changes();
```

### 4.3 Trigger: Prevenir Edición de Reportes Aprobados

**Función**: Prevenir modificación de reportes en estado APROBADO o CERRADO.

```sql
CREATE OR REPLACE FUNCTION prevent_approved_edits()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IN ('APROBADO', 'CERRADO') THEN
        RAISE EXCEPTION 'No se puede modificar un reporte aprobado o cerrado';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_prevent_approved_edits
BEFORE UPDATE ON time_reports
FOR EACH ROW
EXECUTE FUNCTION prevent_approved_edits();
```

---

## 5. VISTAS ÚTILES

### 5.1 Vista: Consolidación por Centro de Costo

```sql
CREATE VIEW v_consolidation_by_center_cost AS
SELECT
    cc.id AS center_cost_id,
    cc.code AS center_cost_code,
    cc.name AS center_cost_name,
    tr.report_date,
    trd.hour_type,
    SUM(trd.hours) AS total_hours,
    SUM(trd.recargo_amount) AS total_recargo
FROM centers_cost cc
INNER JOIN time_report_details trd ON trd.center_cost_id = cc.id
INNER JOIN time_reports tr ON tr.id = trd.time_report_id
WHERE tr.status = 'APROBADO'
GROUP BY cc.id, cc.code, cc.name, tr.report_date, trd.hour_type;
```

### 5.2 Vista: Consolidación por Proyecto

```sql
CREATE VIEW v_consolidation_by_project AS
SELECT
    p.id AS project_id,
    p.code AS project_code,
    p.name AS project_name,
    tr.report_date,
    trd.hour_type,
    SUM(trd.hours) AS total_hours,
    SUM(trd.recargo_amount) AS total_recargo
FROM projects p
INNER JOIN time_report_details trd ON trd.project_id = p.id
INNER JOIN time_reports tr ON tr.id = trd.time_report_id
WHERE tr.status = 'APROBADO'
GROUP BY p.id, p.code, p.name, tr.report_date, trd.hour_type;
```

---

## 6. ÍNDICES ADICIONALES

### 6.1 Índices Compuestos

```sql
-- Búsqueda rápida de reportes por usuario y fecha
CREATE INDEX idx_time_reports_user_date 
ON time_reports(user_id, report_date DESC);

-- Búsqueda rápida de reportes pendientes por director
CREATE INDEX idx_time_reports_pending_director 
ON time_reports(status, report_date) 
WHERE status = 'ENVIADO';

-- Consolidación rápida por período
CREATE INDEX idx_time_report_details_consolidation 
ON time_report_details(time_report_id, hour_type, center_cost_id, project_id);
```

---

## 7. RESTRICCIONES DE INTEGRIDAD

### 7.1 Foreign Keys

Todas las relaciones están protegidas con foreign keys con `ON DELETE CASCADE` o `ON DELETE RESTRICT` según corresponda.

### 7.2 Check Constraints

- Validación de estados válidos
- Validación de rangos de valores
- Validación de fechas

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Autor**: Equipo de Desarrollo  
**Estado**: Aprobado
