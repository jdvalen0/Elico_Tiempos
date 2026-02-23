# Configuración de la base de datos (PostgreSQL)

El error **"the provided database credentials for \`elico\` are not valid"** significa que el usuario/contraseña de `DATABASE_URL` en `backend/.env` no son aceptados por PostgreSQL.

## Pasos en Ubuntu

### 1. PostgreSQL instalado y en ejecución

```bash
sudo apt update && sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 2. Crear usuario y base de datos

Desde `backend/`:

```bash
chmod +x scripts/setup-db-postgres.sh
DB_PASSWORD='elige_una_contraseña' ./scripts/setup-db-postgres.sh
```

O sin variable (te pedirá la contraseña):

```bash
./scripts/setup-db-postgres.sh
```

### 3. Configurar `.env`

En `backend/.env` debe coincidir usuario, contraseña y nombre de BD:

```env
DATABASE_URL="postgresql://elico:elige_una_contraseña@localhost:5432/sistema_tiempos"
```

(Usa la **misma** contraseña que pusiste en el paso 2.)

### 4. Permiso CREATEDB (para Prisma migrate)

El usuario de BD debe poder crear bases de datos (shadow DB de Prisma). Si falla P3014:

```bash
sudo -u postgres psql -c "ALTER ROLE elico CREATEDB;"
```

### 5. Migraciones y datos iniciales

Desde `backend/`:

```bash
npx prisma migrate dev
npm run seed
```

Si no existe `prisma/seed.ts`, el seed fallará; en ese caso solo migra. El usuario de prueba (si el seed existe) suele ser `admin@sistema-tiempos.com` / `elico123` (ver GUIA_PRUEBAS_E2E.md).

### 6. Reiniciar backend

Detén `./start-all.sh` (Ctrl+C) y vuélvelo a ejecutar desde la raíz del proyecto.

---

### Si sale "unknown user postgres"

En algunas instalaciones (Snap, etc.) no existe el usuario de sistema `postgres`. Vuelve a ejecutar el script; imprimirá el SQL para ejecutarlo a mano:

```bash
DB_PASSWORD='elico123' ./scripts/setup-db-postgres.sh
```

Copia el bloque SQL que muestre, abre un cliente conectado a PostgreSQL (con el usuario que uses como superusuario) y pégalo. Ejemplos de conexión:

- `psql -h localhost -U postgres -d postgres` (si el rol `postgres` existe y acepta contraseña)
- `psql -h localhost -d postgres` (si tu usuario de sistema tiene rol con mismo nombre y peer/ident)

Si PostgreSQL lo instalaste con Snap, a veces el superusuario es tu propio usuario. Prueba: `psql -h localhost -d postgres` y, si pide contraseña, la que hayas puesto al instalar.

---

**Alternativa:** Si ya tienes un usuario PostgreSQL (p. ej. tu usuario de sistema o `postgres`), puedes usar ese usuario en `DATABASE_URL` y crear solo la base de datos:

```bash
sudo -u postgres psql -c "CREATE DATABASE sistema_tiempos OWNER tu_usuario;"
```

Luego en `.env`: `DATABASE_URL="postgresql://tu_usuario:tu_password@localhost:5432/sistema_tiempos"`.
