#!/bin/bash
# Crea usuario y BD en PostgreSQL para que DATABASE_URL funcione.
# Uso: DB_PASSWORD='tu_password' ./scripts/setup-db-postgres.sh
# Sin usuario de sistema 'postgres': conecta con psql y pega el SQL que imprime el script.

set -e
cd "$(dirname "$0")/.."

USER_NAME="${DB_USER:-elico}"
DB_NAME="${DB_NAME:-sistema_tiempos}"

if [ -z "${DB_PASSWORD}" ]; then
    echo -n "Contraseña para usuario PostgreSQL '$USER_NAME': "
    read -s DB_PASSWORD
    echo
fi
if [ -z "${DB_PASSWORD}" ]; then
    echo "❌ Se necesita DB_PASSWORD"
    exit 1
fi

run_psql() {
    if id -u postgres &>/dev/null; then
        sudo -u postgres psql -v ON_ERROR_STOP=1 "$@"
    elif [ -n "${PSQL_CONNECT}" ]; then
        psql "${PSQL_CONNECT}" -v ON_ERROR_STOP=1 "$@"
    else
        return 1
    fi
}

echo "Creando usuario '$USER_NAME' y base de datos '$DB_NAME'..."

if ! run_psql -t -c "SELECT 1 FROM pg_roles WHERE rolname = '$USER_NAME'" 2>/dev/null | grep -q 1; then
    run_psql -c "CREATE ROLE $USER_NAME WITH LOGIN PASSWORD '$DB_PASSWORD' CREATEDB;" 2>/dev/null || true
else
    run_psql -c "ALTER ROLE $USER_NAME WITH PASSWORD '$DB_PASSWORD'; ALTER ROLE $USER_NAME CREATEDB;" 2>/dev/null || true
fi

if ! run_psql -t -c "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" 2>/dev/null | grep -q 1; then
    run_psql -c "CREATE DATABASE $DB_NAME OWNER $USER_NAME;" 2>/dev/null || true
fi

run_psql -d "$DB_NAME" -c "GRANT ALL ON SCHEMA public TO $USER_NAME;" 2>/dev/null || true

if run_psql -d "$DB_NAME" -t -c "SELECT 1" &>/dev/null; then
    echo "✅ Listo. En backend/.env usa:"
    echo "   DATABASE_URL=\"postgresql://${USER_NAME}:TU_MISMA_PASSWORD@localhost:5432/${DB_NAME}\""
    echo ""
    echo "Luego: npx prisma migrate dev   y   npm run seed (si existe)"
    exit 0
fi

# Sin usuario postgres o sin poder conectar: imprimir SQL para ejecución manual
echo "⚠️  No se pudo ejecutar como usuario 'postgres' (no existe o sin acceso)."
echo "   Conéctate a PostgreSQL con un superusuario y ejecuta este SQL:"
echo ""
echo "---"
escaped_pass="${DB_PASSWORD//\'/\'\'}"
cat <<EOSQL
-- Crear rol y BD (CREATEDB necesario para Prisma migrate shadow)
CREATE ROLE $USER_NAME WITH LOGIN PASSWORD '$escaped_pass' CREATEDB;
CREATE DATABASE $DB_NAME OWNER $USER_NAME;
\c $DB_NAME
GRANT ALL ON SCHEMA public TO $USER_NAME;
EOSQL
echo "---"
echo ""
echo "Ejemplo de conexión (ajusta usuario si no es postgres):"
echo "  psql -h localhost -U postgres -d postgres"
echo "  o si tienes usuario igual a tu usuario de sistema:"
echo "  psql -h localhost -d postgres"
echo ""
echo "Después en backend/.env: DATABASE_URL=\"postgresql://${USER_NAME}:${DB_PASSWORD}@localhost:5432/${DB_NAME}\""
