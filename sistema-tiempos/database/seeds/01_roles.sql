-- =====================================================
-- Seed: Roles del Sistema
-- =====================================================

-- Insertar roles si no existen
INSERT INTO roles (name, description)
VALUES 
    ('PROFESIONAL', 'Empleado que reporta tiempo trabajado'),
    ('DIRECTOR', 'Director de área que aprueba reportes de su equipo'),
    ('CONTABILIDAD', 'Personal de contabilidad que consolida y procesa reportes aprobados'),
    ('ADMINISTRADOR', 'Administrador del sistema con acceso completo')
ON CONFLICT (name) DO NOTHING;
