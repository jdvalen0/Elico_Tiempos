#!/bin/bash

# Script para inicializar la base de datos de Elico_Tiempos (Puerto 5433)

echo "🔧 Inicializando Base de Datos en puerto 5433..."
echo ""

# 1. Asegurar esquema y permisos
echo "🔑 Preparando esquema elico_schema..."
PGPASSWORD=elico123 psql -h localhost -p 5433 -U elico -d sistema_tiempos -c "CREATE SCHEMA IF NOT EXISTS elico_schema; ALTER ROLE elico SET search_path TO elico_schema, public;"
echo "   (El esquema y el search_path han sido configurados para evitar 'permission denied')"
sleep 1

# 2. Crear tablas desde schema.sql
echo "🏗️  Creando tablas..."
PGPASSWORD=elico123 psql -h localhost -p 5433 -U elico -d sistema_tiempos -f database/schema.sql

# 3. Insertar semillas (Seeds)
echo "🌱 Insertando datos iniciales (Seeds)..."
PGPASSWORD=elico123 psql -h localhost -p 5433 -U elico -d sistema_tiempos -f database/seeds/01_roles.sql
PGPASSWORD=elico123 psql -h localhost -p 5433 -U elico -d sistema_tiempos -f database/seeds/02_labor_parameters.sql
PGPASSWORD=elico123 psql -h localhost -p 5433 -U elico -d sistema_tiempos -f database/seeds/03_holidays_2026.sql
PGPASSWORD=elico123 psql -h localhost -p 5433 -U elico -d sistema_tiempos -f database/seeds/04_admin_user.sql
PGPASSWORD=elico123 psql -h localhost -p 5433 -U elico -d sistema_tiempos -f database/seeds/05_sample_data.sql

# 4. Ajustar usuario de prueba prometido
echo "🔧 Ajustando credenciales de Juan Pérez..."
PGPASSWORD=elico123 psql -h localhost -p 5433 -U elico -d sistema_tiempos -c "UPDATE users SET email = 'juan.perez@elico.com', password_hash = crypt('elico123', gen_salt('bf', 12)) WHERE email = 'empleado1@empresa.com';"

echo ""
echo "✅ Base de datos inicializada correctamente."
echo "📝 Usuario de prueba: juan.perez@elico.com / elico123"
echo ""
