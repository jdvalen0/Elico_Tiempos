#!/bin/bash

# =====================================================
# Script de Inicialización de Base de Datos
# Sistema de Reporte de Tiempo
# =====================================================

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Directorio base
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
DB_DIR="$PROJECT_DIR/database"

echo -e "${GREEN}=====================================================${NC}"
echo -e "${GREEN}Inicialización de Base de Datos${NC}"
echo -e "${GREEN}=====================================================${NC}"

# Verificar variables de entorno
if [ -z "$DATABASE_URL" ]; then
    echo -e "${YELLOW}⚠️  DATABASE_URL no está definida${NC}"
    echo -e "${YELLOW}   Usando: postgresql://postgres:postgres@localhost:5432/sistema_tiempos${NC}"
    export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sistema_tiempos"
fi

# Extraer información de la base de datos
DB_NAME=$(echo $DATABASE_URL | sed -n 's/.*\/\([^?]*\).*/\1/p')
DB_USER=$(echo $DATABASE_URL | sed -n 's/.*:\/\/\([^:]*\):.*/\1/p')
DB_HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\):.*/\1/p')
DB_PORT=$(echo $DATABASE_URL | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')

echo -e "\n${GREEN}Configuración:${NC}"
echo -e "  Base de datos: $DB_NAME"
echo -e "  Usuario: $DB_USER"
echo -e "  Host: $DB_HOST"
echo -e "  Puerto: $DB_PORT"

# Verificar conexión
echo -e "\n${YELLOW}Verificando conexión a PostgreSQL...${NC}"
if ! psql "$DATABASE_URL" -c "SELECT 1;" > /dev/null 2>&1; then
    echo -e "${RED}❌ No se pudo conectar a la base de datos${NC}"
    echo -e "${RED}   Verifica que PostgreSQL esté corriendo y las credenciales sean correctas${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Conexión exitosa${NC}"

# Crear base de datos si no existe
echo -e "\n${YELLOW}Creando base de datos si no existe...${NC}"
POSTGRES_URL=$(echo $DATABASE_URL | sed "s/\/[^\/]*$/\/postgres/")
psql "$POSTGRES_URL" -c "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1 || \
    psql "$POSTGRES_URL" -c "CREATE DATABASE $DB_NAME;"
echo -e "${GREEN}✓ Base de datos lista${NC}"

# Ejecutar schema
echo -e "\n${YELLOW}Ejecutando schema de base de datos...${NC}"
if [ -f "$DB_DIR/schema.sql" ]; then
    psql "$DATABASE_URL" -f "$DB_DIR/schema.sql"
    echo -e "${GREEN}✓ Schema ejecutado${NC}"
else
    echo -e "${RED}❌ No se encontró schema.sql${NC}"
    exit 1
fi

# Ejecutar seeds
echo -e "\n${YELLOW}Ejecutando seeds...${NC}"
SEED_DIR="$DB_DIR/seeds"
if [ -d "$SEED_DIR" ]; then
    for seed_file in "$SEED_DIR"/*.sql; do
        if [ -f "$seed_file" ]; then
            echo -e "  Ejecutando: $(basename $seed_file)"
            psql "$DATABASE_URL" -f "$seed_file"
        fi
    done
    echo -e "${GREEN}✓ Seeds ejecutados${NC}"
else
    echo -e "${YELLOW}⚠️  No se encontró directorio de seeds${NC}"
fi

# Ejecutar migraciones de Prisma (si existe)
if [ -d "$PROJECT_DIR/backend/prisma" ]; then
    echo -e "\n${YELLOW}Ejecutando migraciones de Prisma...${NC}"
    cd "$PROJECT_DIR/backend"
    if command -v npx &> /dev/null; then
        npx prisma migrate deploy || echo -e "${YELLOW}⚠️  Migraciones de Prisma no ejecutadas (puede ser normal)${NC}"
        npx prisma generate
        echo -e "${GREEN}✓ Prisma configurado${NC}"
    else
        echo -e "${YELLOW}⚠️  npx no encontrado, saltando migraciones de Prisma${NC}"
    fi
fi

echo -e "\n${GREEN}=====================================================${NC}"
echo -e "${GREEN}✅ Inicialización completada${NC}"
echo -e "${GREEN}=====================================================${NC}"
echo -e "\n${YELLOW}⚠️  IMPORTANTE:${NC}"
echo -e "  1. Cambia la contraseña del usuario administrador"
echo -e "  2. Revisa los parámetros laborales en la base de datos"
echo -e "  3. Configura los festivos según el calendario oficial"
echo -e "\n"
