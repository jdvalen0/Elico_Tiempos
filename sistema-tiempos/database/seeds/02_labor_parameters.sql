-- =====================================================
-- Seed: Parámetros Laborales
-- =====================================================

-- Insertar parámetros laborales según legislación colombiana
INSERT INTO labor_parameters (parameter_key, parameter_value, description, unit, is_active)
VALUES 
    -- Límites de jornada
    ('MAX_DAILY_HOURS', 8.00, 'Jornada máxima diaria de horas ordinarias', 'horas', true),
    ('MAX_WEEKLY_HOURS', 48.00, 'Jornada máxima semanal de horas ordinarias', 'horas', true),
    ('MAX_DAILY_OVERTIME', 2.00, 'Límite máximo de horas extras diarias', 'horas', true),
    ('MAX_WEEKLY_OVERTIME', 12.00, 'Límite máximo de horas extras semanales', 'horas', true),
    
    -- Horarios
    ('NIGHT_SHIFT_START', 22.00, 'Hora de inicio del trabajo nocturno', 'hora', true),
    ('NIGHT_SHIFT_END', 6.00, 'Hora de fin del trabajo nocturno', 'hora', true),
    
    -- Recargos legales (porcentajes)
    ('RECARGO_NOCTURNO', 35.00, 'Recargo por trabajo nocturno (Art. 169 CST)', '%', true),
    ('RECARGO_DOMINICAL', 75.00, 'Recargo por trabajo dominical (Art. 179 CST)', '%', true),
    ('RECARGO_FESTIVO', 75.00, 'Recargo por trabajo en día festivo (Art. 179 CST)', '%', true),
    
    -- Recargos por horas extras
    ('RECARGO_EXTRA_DIURNA', 25.00, 'Recargo por hora extra diurna (Art. 161 CST)', '%', true),
    ('RECARGO_EXTRA_NOCTURNA', 75.00, 'Recargo por hora extra nocturna', '%', true),
    ('RECARGO_EXTRA_DOMINICAL_FESTIVA', 100.00, 'Recargo por hora extra dominical o festiva', '%', true)
ON CONFLICT (parameter_key) DO UPDATE
SET 
    parameter_value = EXCLUDED.parameter_value,
    description = EXCLUDED.description,
    unit = EXCLUDED.unit,
    updated_at = CURRENT_TIMESTAMP;
