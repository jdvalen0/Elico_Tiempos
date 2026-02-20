-- =====================================================
-- Seed: Usuario Administrador Inicial
-- =====================================================

-- IMPORTANTE: Cambiar la contraseña después de la primera ejecución
-- La contraseña por defecto es: Admin123! (hash bcrypt)

-- Insertar usuario administrador
INSERT INTO users (
    email,
    password_hash,
    first_name,
    last_name,
    employee_id,
    is_active
)
VALUES (
    'admin@sistema-tiempos.com',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', -- Admin123!
    'Administrador',
    'Sistema',
    'ADMIN001',
    true
)
ON CONFLICT (email) DO NOTHING;

-- Asignar rol de administrador
INSERT INTO user_roles (user_id, role_id, assigned_at)
SELECT 
    u.id,
    r.id,
    CURRENT_TIMESTAMP
FROM users u
CROSS JOIN roles r
WHERE u.email = 'admin@sistema-tiempos.com'
  AND r.name = 'ADMINISTRADOR'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- NOTA: Después de crear el usuario, ejecutar:
-- UPDATE users SET password_hash = crypt('NuevaContraseñaSegura', gen_salt('bf', 12))
-- WHERE email = 'admin@sistema-tiempos.com';
