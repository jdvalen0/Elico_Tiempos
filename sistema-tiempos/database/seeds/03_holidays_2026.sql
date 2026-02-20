-- =====================================================
-- Seed: Días Festivos Colombia 2026
-- =====================================================

-- Insertar días festivos de Colombia para 2026
INSERT INTO holidays (date, name, is_national, year)
VALUES 
    -- Enero
    ('2026-01-01', 'Año Nuevo', true, 2026),
    ('2026-01-06', 'Día de los Reyes Magos', true, 2026),
    ('2026-01-12', 'Día de la Virgen de la Candelaria', false, 2026),
    
    -- Marzo
    ('2026-03-23', 'Día de San José', true, 2026),
    
    -- Abril
    ('2026-04-18', 'Jueves Santo', true, 2026),
    ('2026-04-19', 'Viernes Santo', true, 2026),
    ('2026-04-20', 'Sábado Santo', false, 2026),
    
    -- Mayo
    ('2026-05-01', 'Día del Trabajo', true, 2026),
    ('2026-05-11', 'Día de la Ascensión', true, 2026),
    ('2026-05-30', 'Día de la Ascensión del Señor', true, 2026),
    
    -- Junio
    ('2026-06-15', 'Corpus Christi', true, 2026),
    ('2026-06-22', 'Sagrado Corazón', true, 2026),
    ('2026-06-29', 'San Pedro y San Pablo', true, 2026),
    
    -- Julio
    ('2026-07-04', 'Día de la Independencia', false, 2026),
    ('2026-07-20', 'Día de la Independencia', true, 2026),
    
    -- Agosto
    ('2026-08-07', 'Batalla de Boyacá', true, 2026),
    ('2026-08-15', 'Asunción de la Virgen', true, 2026),
    ('2026-08-17', 'Día de la Independencia de Antioquia', false, 2026),
    
    -- Octubre
    ('2026-10-12', 'Día de la Raza', true, 2026),
    
    -- Noviembre
    ('2026-11-02', 'Día de los Difuntos', true, 2026),
    ('2026-11-16', 'Día de la Independencia de Cartagena', false, 2026),
    
    -- Diciembre
    ('2026-12-08', 'Día de la Inmaculada Concepción', true, 2026),
    ('2026-12-25', 'Navidad', true, 2026)
ON CONFLICT (date) DO NOTHING;

-- Nota: Algunos festivos pueden variar según el calendario oficial del gobierno
-- Verificar con el calendario oficial de Colombia 2026
