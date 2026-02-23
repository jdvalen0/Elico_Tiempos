# MANUAL TÉCNICO DE DESARROLLO - ELICO TIEMPOS (2026)

Este documento proporciona una inmersión profunda en la ingeniería del sistema Elico_Tiempos, detallando la arquitectura, seguridad, modelo de datos y la implementación lógica de la normativa laboral colombiana 2026.

---

## 1. ARQUITECTURA DETALLADA

El sistema emplea un patrón de **Arquitectura en Capas** para asegurar la separación de responsabilidades y facilidad de mantenimiento.

### Capas del Backend:
1.  **Controladores (`src/controllers`)**: Gestionan la entrada HTTP, validan el esquema de datos (usando Zod) y coordinan las llamadas a servicios.
2.  **Servicios (`src/services`)**: Contienen la **Lógica de Negocio**. Aquí reside el cumplimiento de las Leyes 2101 y 2466. Es agnóstico al protocolo de transporte (HTTP, CLI, etc.).
3.  **ORM / Data Access (`src/utils/prismaClient.ts`)**: Capa de abstracción de datos usando Prisma, implementando el patrón **Singleton** para optimizar el pool de conexiones a PostgreSQL.
4.  **Middleware (`src/middlewares`)**: Funciones transversales para seguridad (Auth), registro de logs (Audit) y manejo de errores.

---

## 2. SEGURIDAD Y AUDITORÍA

### A. Autenticación y Autorización
- **JWT (JSON Web Tokens)**: Implementa tokens de acceso (1h) y tokens de refresco (7d).
- **RBAC (Role Based Access Control)**: Las rutas están protegidas por roles. Un `PROFESIONAL` no puede invocar endpoints de aprobación reservados para el `DIRECTOR`.
- **Hashing de Contraseñas**: Se utiliza `bcrypt` con un salto (salt) de 10 para garantizar que las contraseñas nunca se almacenen en texto plano.

### B. Firma Digital de Reportes (Integridad)
Para evitar la alteración de reportes aprobados, el sistema implementa un mecanismo de **Hash de Integridad**:
1.  Al aprobar un reporte, se concatena: `ID_Reporte + Fecha + UserID + Suma_Horas + Secret_Key`.
2.  Se genera un hash **SHA-256**.
3.  Este hash se almacena en el campo `approval_hash`.
4.  Cualquier intento de modificar el reporte en la DB directamente invalidaría este sello digital, detectable en auditorías de nómina.

---

## 3. MODELO DE DATOS Y BASE DE DATOS

### Tablas Críticas y Restricciones:

| Tabla | Función | Campos Clave |
| :--- | :--- | :--- |
| `users` | Identidad | `email` (Unique), `role`, `password_hash` |
| `time_reports` | Cabecera | `report_date`, `status` (Enum), `approval_hash` |
| `time_report_details` | Líneas de tiempo | `hours`, `hour_type` (Enum), `start_time`, `end_time` |
| `labor_parameters` | Reglas 2026 | `parameter_key`, `parameter_value` |
| `holidays` | Festivos | `date`, `is_national`, `year` |

**Triggers SQL Proactivos**:
- `audit_time_reports_changes`: Registra automáticamente cualquier cambio en una tabla de auditoría.
- `prevent_approved_edits`: Función PL/pgSQL que lanza una excepción si se intenta editar un reporte con estado 'APROBADO', protegiendo la integridad de la nómina.

---

## 4. IMPLEMENTACIÓN DE LA NORMATIVA 2026

### Lógica en `src/services/laborRules.service.ts`:

1.  **Jornada Nocturna (Ley 2466/2025)**:
    - Función: `calculateNightHours(start, end, nightStart=19, nightEnd=6)`.
    - Lógica: Itera minuto a minuto para calcular con precisión quirúrgica el cruce de medianoche y la asignación de recargos.
    - Cambio clave: El parámetro `nightStart` ahora es **19** (7 PM).

2.  **Límites Semanales (Ley 2101/2021)**:
    - El sistema consulta el total de horas reportadas en la semana actual mediante SQL: `WHERE report_date BETWEEN weekStart AND weekEnd`.
    - Valida contra el parámetro dinámico `MAX_WEEKLY_HOURS` (44h antes de Julio 2026, 42h después).

3.  **Recargos Acumulativos**:
    - Si un usuario reporta `NOCTURNA_DOMINICAL`, el sistema suma: `RECARGO_NOCTURNO (35%) + RECARGO_DOMINICAL (80%) = 115%`.
    - Esto asegura que el empleado reciba el pago justo por condiciones concurrentes.

---

## 5. MEJORES PRÁCTICAS Y PATRONES

- **Clean Code**: Nombres descriptivos, funciones de responsabilidad única.
- **SOLID**:
    - *Responsabilidad Única*: El controlador solo orquestra, el servicio solo calcula.
    - *Abierto/Cerrado*: Los tipos de hora están en Enums, permitiendo añadir `DOMINICAL_SEMESTRE_2` sin cambiar la estructura.
- **Validación con Zod**: Todos los datos entrantes a la API son validados contra esquemas TypeScript en tiempo de ejecución, eliminando errores de tipo y ataques de inyección de datos mal formateados.

---

## 6. MANTENIMIENTO Y EXTENSIÓN

- **Actualizar Parámetros**: No requiere cambios de código. Simplemente actualice los valores en la tabla `labor_parameters`.
- **Nuevos Festivos**: Insertar en la tabla `holidays`. El sistema los detectará automáticamente en los cálculos de recargos.

---

**Tecnologías Utilizadas**: Node.js, Express, TypeScript, Prisma, PostgreSQL, React, Material UI.

---

## 7. ACTIVACIÓN EN MÁQUINA NUEVA

Al cambiar de máquina o clonar el repo, no existen `node_modules`; por tanto `nodemon` y `vite` no están disponibles y `./start-all.sh` falla con "not found".

**Pasos:**

1. Tener instalado **Node.js LTS** y **npm**.
2. Desde la raíz de `sistema-tiempos/` ejecutar:
   ```bash
   ./setup-env.sh
   ```
   Este script instala dependencias en backend y frontend y ejecuta `prisma generate`.
3. Configurar `backend/.env` (copiar de `backend/.env.example`) con `DATABASE_URL` y secretos JWT.
4. Arrancar con `./start-all.sh`.

Opcionalmente, `start-all.sh` detecta si faltan dependencias y lanza `setup-env.sh` automáticamente.
