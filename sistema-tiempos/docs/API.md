# Documentación de API
## Sistema de Reporte de Tiempo

---

## Base URL

```
http://localhost:3000/api
```

---

## Autenticación

Todas las rutas (excepto login) requieren autenticación mediante JWT.

**Header requerido:**
```
Authorization: Bearer <token>
```

---

## Endpoints

### Autenticación

#### POST `/auth/login`
Iniciar sesión

**Body:**
```json
{
  "email": "usuario@empresa.com",
  "password": "contraseña"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "refreshToken": "refresh_token_here",
  "user": {
    "id": "uuid",
    "email": "usuario@empresa.com",
    "firstName": "Juan",
    "lastName": "Pérez",
    "roles": ["PROFESIONAL"]
  }
}
```

---

### Reportes de Tiempo

#### GET `/time-reports`
Obtener reportes de tiempo

**Query Parameters:**
- `status` (opcional): BORRADOR, ENVIADO, APROBADO, RECHAZADO, CERRADO
- `startDate` (opcional): Fecha inicio (YYYY-MM-DD)
- `endDate` (opcional): Fecha fin (YYYY-MM-DD)
- `userId` (opcional): ID del usuario (solo admin/director)

**Response:**
```json
[
  {
    "id": "uuid",
    "reportDate": "2026-01-15",
    "status": "APROBADO",
    "totalHours": 8.5,
    "observations": "Observaciones",
    "user": {
      "id": "uuid",
      "firstName": "Juan",
      "lastName": "Pérez"
    },
    "details": [...]
  }
]
```

#### POST `/time-reports`
Crear nuevo reporte

**Body:**
```json
{
  "reportDate": "2026-01-15",
  "observations": "Observaciones opcionales",
  "details": [
    {
      "projectId": "uuid",
      "centerCostId": "uuid",
      "hourType": "ORDINARIA",
      "hours": 8.0,
      "startTime": "08:00",
      "endTime": "17:00"
    }
  ]
}
```

#### PUT `/time-reports/:id`
Actualizar reporte (solo BORRADOR)

#### DELETE `/time-reports/:id`
Eliminar reporte (solo BORRADOR)

#### POST `/time-reports/:id/send`
Enviar reporte a aprobación

---

### Aprobaciones

#### GET `/approvals/pending`
Obtener reportes pendientes de aprobación (solo DIRECTOR)

#### POST `/approvals/:id/approve`
Aprobar reporte

#### POST `/approvals/:id/reject`
Rechazar reporte

**Body:**
```json
{
  "reason": "Motivo del rechazo (mínimo 10 caracteres)"
}
```

#### POST `/approvals/:id/return`
Devolver reporte para corrección

**Body:**
```json
{
  "comments": "Comentarios (mínimo 10 caracteres)"
}
```

---

### Consolidación

#### GET `/consolidation/center-cost`
Consolidar por centro de costo

**Query Parameters:**
- `startDate` (requerido): Fecha inicio
- `endDate` (requerido): Fecha fin

#### GET `/consolidation/project`
Consolidar por proyecto

#### GET `/consolidation/employee`
Consolidar por empleado

#### GET `/consolidation/period`
Consolidar por período

#### GET `/consolidation/payroll-file`
Generar archivo para nómina

**Query Parameters:**
- `startDate` (requerido)
- `endDate` (requerido)
- `format` (opcional): csv, json (default: csv)

**Response:** Archivo CSV o JSON

#### GET `/consolidation/accounting-report`
Generar reporte contable

**Query Parameters:**
- `startDate` (requerido)
- `endDate` (requerido)

#### GET `/consolidation/monthly-report`
Generar reporte mensual

**Query Parameters:**
- `year` (requerido)
- `month` (requerido)

---

### Usuarios

#### GET `/users`
Obtener usuarios (solo ADMIN)

#### POST `/users`
Crear usuario (solo ADMIN)

#### PUT `/users/:id`
Actualizar usuario (solo ADMIN)

#### DELETE `/users/:id`
Eliminar usuario (solo ADMIN)

---

### Auditoría

#### GET `/audit/logs`
Obtener logs de auditoría (solo ADMIN)

**Query Parameters:**
- `userId` (opcional)
- `action` (opcional)
- `entityType` (opcional)
- `startDate` (opcional)
- `endDate` (opcional)

---

## Códigos de Estado HTTP

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Errores

**Formato de error:**
```json
{
  "error": "Mensaje de error",
  "code": "ERROR_CODE",
  "details": {}
}
```

---

**Versión**: 1.0  
**Fecha**: Enero 2026
