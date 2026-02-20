-- =====================================================
-- Seed: Datos de Prueba (Opcional)
-- =====================================================
-- Este seed crea datos de ejemplo para desarrollo y pruebas
-- NO ejecutar en producción

-- Insertar usuarios de prueba
INSERT INTO users (email, password_hash, first_name, last_name, employee_id, is_active)
VALUES 
    -- Empleado 1
    ('empleado1@empresa.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'Juan', 'Pérez', 'EMP001', true),
    -- Empleado 2
    ('empleado2@empresa.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'María', 'González', 'EMP002', true),
    -- Director 1
    ('director1@empresa.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'Carlos', 'Rodríguez', 'DIR001', true),
    -- Contador 1
    ('contador1@empresa.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'Ana', 'Martínez', 'CONT001', true)
ON CONFLICT (email) DO NOTHING;

-- Asignar roles
INSERT INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u
CROSS JOIN roles r
WHERE (u.email = 'empleado1@empresa.com' AND r.name = 'PROFESIONAL')
   OR (u.email = 'empleado2@empresa.com' AND r.name = 'PROFESIONAL')
   OR (u.email = 'director1@empresa.com' AND r.name = 'DIRECTOR')
   OR (u.email = 'contador1@empresa.com' AND r.name = 'CONTABILIDAD')
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Crear jerarquía (director -> empleados)
INSERT INTO user_hierarchy (director_id, employee_id)
SELECT 
    d.id AS director_id,
    e.id AS employee_id
FROM users d
CROSS JOIN users e
WHERE d.email = 'director1@empresa.com'
  AND e.email IN ('empleado1@empresa.com', 'empleado2@empresa.com')
ON CONFLICT (director_id, employee_id) DO NOTHING;

-- Crear centros de costo de ejemplo (Formatos OID, OIA, OIE)
INSERT INTO centers_cost (code, name, description, is_active)
VALUES 
    ('OID26', 'Digitalización 2026', 'Centro de costo para proyectos de digitalización año 2026', true),
    ('OIA26', 'Automatización 2026', 'Centro de costo para proyectos de automatización año 2026', true),
    ('OIE26', 'Energía 2026', 'Centro de costo para proyectos de energía año 2026', true)
ON CONFLICT (code) DO NOTHING;

-- Crear proyectos de ejemplo
INSERT INTO projects (code, name, description, center_cost_id, start_date, end_date, is_active)
SELECT 
    'OID26001',
    'Proyecto Digitalización Archivos',
    'Escaneo y digitalización de archivos históricos',
    cc.id,
    '2026-01-01',
    '2026-12-31',
    true
FROM centers_cost cc
WHERE cc.code = 'OID26'
ON CONFLICT (code) DO NOTHING;

INSERT INTO projects (code, name, description, center_cost_id, start_date, end_date, is_active)
SELECT 
    'OIA25004',
    'Control de Procesos B+',
    'Automatización de línea de producción B+',
    cc.id,
    '2026-02-01',
    '2026-11-30',
    true
FROM centers_cost cc
WHERE cc.code = 'OIA26'
ON CONFLICT (code) DO NOTHING;

-- NOTA: Las contraseñas por defecto son: Test123!
-- Cambiar después de la primera ejecución
