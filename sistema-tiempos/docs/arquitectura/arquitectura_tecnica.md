# Arquitectura Técnica - Sistema de Reporte de Tiempo
## Diseño de Sistema Empresarial

---

## 1. ARQUITECTURA GENERAL

### 1.1 Arquitectura en Capas

```
┌─────────────────────────────────────────────────────────┐
│                    CAPA DE PRESENTACIÓN                  │
│  React 18 + TypeScript + Material-UI + Redux Toolkit    │
└─────────────────────────────────────────────────────────┘
                            ↕ HTTPS/TLS 1.3
┌─────────────────────────────────────────────────────────┐
│                    CAPA DE API                           │
│  Node.js + Express + TypeScript + JWT + RBAC            │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│              CAPA DE LÓGICA DE NEGOCIO                   │
│  Services + Motor de Reglas + Validaciones              │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│              CAPA DE PERSISTENCIA                        │
│  PostgreSQL 15+ + Prisma ORM + Triggers                 │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│              CAPA DE AUDITORÍA                           │
│  Tablas de Log + Triggers + Hash Digital                │
└─────────────────────────────────────────────────────────┘
```

### 1.2 Componentes Principales

1. **Frontend Web Application**
   - Interfaz de usuario responsive
   - Gestión de estado global
   - Autenticación y autorización en cliente
   - Notificaciones en tiempo real

2. **Backend API REST**
   - Endpoints para todas las operaciones
   - Middleware de autenticación
   - Middleware de autorización (RBAC)
   - Validación de entrada
   - Manejo de errores centralizado

3. **Motor de Reglas Laborales**
   - Validación de límites legales
   - Cálculo automático de recargos
   - Validación de jornadas
   - Alertas automáticas

4. **Sistema de Auditoría**
   - Registro de todas las operaciones
   - Hash digital de reportes aprobados
   - Logs no alterables
   - Trazabilidad completa

5. **Sistema de Notificaciones**
   - Email automático
   - Notificaciones en aplicación
   - Cola de mensajes

6. **Módulo de Consolidación**
   - Consolidación por centro de costo
   - Consolidación por proyecto
   - Consolidación por empleado
   - Consolidación por período
   - Generación de archivos para nómina

---

## 2. STACK TECNOLÓGICO

### 2.1 Frontend

#### Tecnologías Core
- **React 18.2+**: Framework UI
- **TypeScript 5.0+**: Tipado estático
- **Material-UI (MUI) 5.14+**: Componentes UI
- **Redux Toolkit 2.0+**: Gestión de estado
- **React Router 6.20+**: Enrutamiento
- **Axios 1.6+**: Cliente HTTP
- **React Query 5.0+**: Gestión de datos del servidor

#### Herramientas de Desarrollo
- **Vite 5.0+**: Build tool
- **ESLint**: Linting
- **Prettier**: Formateo de código
- **Vitest**: Testing unitario
- **React Testing Library**: Testing de componentes

### 2.2 Backend

#### Tecnologías Core
- **Node.js 20 LTS**: Runtime
- **Express 4.18+**: Framework web
- **TypeScript 5.0+**: Tipado estático
- **Prisma 5.7+**: ORM
- **PostgreSQL 15+**: Base de datos
- **JWT**: Autenticación
- **Bcrypt**: Hash de contraseñas
- **Zod**: Validación de esquemas

#### Herramientas de Desarrollo
- **Jest**: Testing
- **Supertest**: Testing de API
- **ESLint**: Linting
- **Prettier**: Formateo
- **Nodemon**: Desarrollo

### 2.3 Base de Datos

- **PostgreSQL 15+**: Base de datos relacional
- **Prisma Migrate**: Migraciones
- **Triggers**: Para auditoría automática
- **Índices**: Para optimización de consultas
- **Vistas**: Para reportes complejos

### 2.4 Infraestructura

- **Docker**: Containerización
- **Docker Compose**: Orquestación local
- **Nginx**: Reverse proxy (producción)
- **PM2**: Process manager (producción)
- **Git**: Control de versiones

---

## 3. MODELO DE DATOS

### 3.1 Diagrama Entidad-Relación (Ver archivo separado)

### 3.2 Principales Entidades

1. **users**: Usuarios del sistema
2. **roles**: Roles (Profesional, Director, Contabilidad, Admin)
3. **user_roles**: Asignación de roles a usuarios
4. **centers_cost**: Centros de costo
5. **projects**: Proyectos
6. **time_reports**: Reportes de tiempo
7. **time_report_details**: Detalle de horas por reporte
8. **approval_history**: Historial de aprobaciones
9. **audit_logs**: Logs de auditoría
10. **labor_parameters**: Parámetros laborales configurables

---

## 4. FLUJO DE APROBACIÓN

### 4.1 Estados del Reporte

```
BORRADOR → ENVIADO → APROBADO → CERRADO
              ↓
          RECHAZADO → BORRADOR (corrección)
```

### 4.2 Transiciones de Estado

1. **BORRADOR → ENVIADO**
   - Acción: Empleado envía reporte
   - Validación: Campos obligatorios completos
   - Notificación: Email al director

2. **ENVIADO → APROBADO**
   - Acción: Director aprueba
   - Validación: Reglas laborales
   - Registro: Hash digital, timestamp, usuario, IP
   - Notificación: Email al empleado
   - Disponibilidad: Automática para contabilidad

3. **ENVIADO → RECHAZADO**
   - Acción: Director rechaza
   - Requisito: Comentario obligatorio
   - Notificación: Email al empleado con motivo

4. **RECHAZADO → BORRADOR**
   - Acción: Empleado corrige
   - Permiso: Edición habilitada

5. **APROBADO → CERRADO**
   - Acción: Contabilidad procesa
   - Bloqueo: No se puede modificar

### 4.3 Validaciones Automáticas

- Jornada máxima diaria (8h ordinarias)
- Jornada máxima semanal (44h / 42h según Ley 2101)
- Límite horas extras diarias (2h)
- Límite horas extras semanales (12h)
- Identificación automática de trabajo nocturno (Desde las 19:00)
- Identificación automática de días dominicales/festivos (Recargo progresivo 80%/90%)

---

## 5. SEGURIDAD

### 5.1 Autenticación

#### Flujo OAuth2 + JWT
1. Usuario envía credenciales
2. Backend valida y genera JWT (access token) + refresh token
3. Cliente almacena tokens (httpOnly cookies o localStorage)
4. Cada request incluye JWT en header Authorization
5. Backend valida JWT en cada request
6. Refresh token para renovar access token

#### Configuración JWT
- **Algoritmo**: HS256
- **Expiración Access Token**: 15 minutos
- **Expiración Refresh Token**: 7 días
- **Secret**: Variable de entorno segura

### 5.2 Autorización (RBAC)

#### Roles y Permisos

| Rol | Permisos |
|-----|----------|
| **Profesional** | Crear/editar borradores, enviar reportes, ver propios |
| **Director** | Ver reportes de equipo, aprobar/rechazar/devolver |
| **Contabilidad** | Ver reportes aprobados, consolidar, exportar |
| **Administrador** | Todo + gestión de usuarios, roles, parámetros |

#### Implementación
- Middleware de autorización en cada endpoint
- Validación de permisos antes de operación
- Log de intentos no autorizados

### 5.3 Encriptación

- **En tránsito**: TLS 1.3 (HTTPS)
- **En reposo**: AES-256 para datos sensibles
- **Contraseñas**: Bcrypt (salt rounds: 12)
- **Hash de reportes**: SHA-256

### 5.4 Protección contra Ataques

- **SQL Injection**: Prisma ORM (parametrizado)
- **XSS**: Sanitización de entrada, React escape automático
- **CSRF**: Tokens CSRF en formularios
- **Rate Limiting**: Límite de requests por IP/usuario
- **Input Validation**: Zod schemas en backend

---

## 6. AUDITORÍA

### 6.1 Registro de Operaciones

Todas las operaciones se registran en `audit_logs`:
- Timestamp
- Usuario
- IP
- Tipo de operación
- Entidad afectada
- Valor anterior (si aplica)
- Valor nuevo (si aplica)

### 6.2 Hash Digital

Cada reporte aprobado genera un hash SHA-256:
- Incluye: ID, fecha, horas, aprobador, timestamp
- Almacenado en `time_reports.approval_hash`
- No alterable después de aprobación

### 6.3 Triggers de Base de Datos

Triggers automáticos en PostgreSQL:
- `audit_time_reports_changes`: Registra cambios en reportes
- `audit_approvals`: Registra aprobaciones
- `prevent_approved_edits`: Previene edición de aprobados

---

## 7. MOTOR DE REGLAS LABORALES

### 7.1 Validaciones

```typescript
interface LaborRules {
  maxDailyHours: number;        // 8
  maxWeeklyHours: number;        // 44 o 42
  maxDailyOvertime: number;      // 2
  maxWeeklyOvertime: number;     // 12
  nightShiftStart: number;       // 19
  nightShiftEnd: number;         // 6
}
```

### 7.2 Cálculo de Recargos

```typescript
interface Recargos {
  nocturno: number;              // 35%
  dominical: number;             // 75%
  festivo: number;                // 75%
  extraDiurna: number;           // 25%
  extraNocturna: number;         // 75%
  extraDominicalFestiva: number; // 100%
}
```

### 7.3 Implementación

- Servicio dedicado: `LaborRulesService`
- Validaciones antes de aprobación
- Cálculo automático en consolidación
- Parámetros configurables en BD

---

## 8. MÓDULO DE CONSOLIDACIÓN

### 8.1 Consolidaciones Disponibles

1. **Por Centro de Costo**
   - Agrupación: `center_cost_id`
   - Suma: Horas por tipo
   - Cálculo: Costos totales

2. **Por Proyecto**
   - Agrupación: `project_id`
   - Suma: Horas por tipo
   - Cálculo: Costos por proyecto

3. **Por Empleado**
   - Agrupación: `user_id`
   - Suma: Horas por tipo
   - Cálculo: Costos por empleado

4. **Por Período**
   - Agrupación: Fecha (mensual, quincenal, semanal)
   - Suma: Horas por tipo
   - Cálculo: Costos totales

### 8.2 Exportación

- **Formato Nómina**: CSV/Excel con formato estándar
- **Formato Contable**: Excel con imputación NIIF
- **Formato Reporte**: PDF con gráficos y estadísticas

---

## 9. DESPLIEGUE

### 9.1 Desarrollo Local

```bash
# Docker Compose para desarrollo
docker-compose up -d
```

### 9.2 Producción

- **Frontend**: Build estático en Nginx
- **Backend**: Node.js con PM2
- **Base de Datos**: PostgreSQL en servidor dedicado
- **Backup**: Automático diario
- **Monitoreo**: Logs centralizados, alertas

### 9.3 CI/CD

- **GitHub Actions** o **GitLab CI**
- Tests automáticos
- Build y deploy automático
- Rollback en caso de error

---

## 10. ESCALABILIDAD

### 10.1 Horizontal

- Múltiples instancias de backend (load balancer)
- Base de datos con réplicas de lectura
- CDN para assets estáticos

### 10.2 Vertical

- Optimización de consultas (índices)
- Caché de consultas frecuentes (Redis)
- Paginación en listados

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Estado**: Aprobado
