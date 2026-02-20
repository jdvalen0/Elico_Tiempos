# Diagramas de Flujo - Sistema de Reporte de Tiempo

---

## 1. FLUJO DE REGISTRO Y APROBACIÓN DE REPORTES

```
┌─────────────┐
│  EMPLEADO   │
└──────┬──────┘
       │
       │ 1. Crea reporte
       ▼
┌─────────────────┐
│ Estado: BORRADOR│
└──────┬──────────┘
       │
       │ 2. Edita (puede hacerlo múltiples veces)
       │
       │ 3. Envía a aprobación
       ▼
┌─────────────────┐
│ Estado: ENVIADO │
└──────┬──────────┘
       │
       │ Notificación automática al DIRECTOR
       │
       ▼
┌─────────────┐
│  DIRECTOR   │
└──────┬──────┘
       │
       ├─→ 4a. APRUEBA
       │       │
       │       ▼
       │   ┌─────────────────┐
       │   │ Estado: APROBADO│
       │   │ Hash digital    │
       │   │ No alterable    │
       │   └──────┬──────────┘
       │          │
       │          │ Disponible para CONTABILIDAD
       │          │
       │          ▼
       │   ┌─────────────┐
       │   │ CONTABILIDAD│
       │   └──────┬───────┘
       │          │
       │          │ 5. Procesa
       │          ▼
       │   ┌─────────────────┐
       │   │ Estado: CERRADO │
       │   └─────────────────┘
       │
       ├─→ 4b. RECHAZA (con motivo obligatorio)
       │       │
       │       ▼
       │   ┌─────────────────┐
       │   │ Estado: RECHAZADO│
       │   └──────┬───────────┘
       │          │
       │          │ Notificación al empleado
       │          │
       │          │ 6. Empleado corrige
       │          ▼
       │   ┌─────────────────┐
       │   │ Estado: BORRADOR │
       │   └─────────────────┘
       │          │
       │          └─→ Vuelve al paso 2
       │
       └─→ 4c. DEVUELVE para corrección (con comentario)
               │
               ▼
           ┌─────────────────┐
           │ Estado: BORRADOR │
           └─────────────────┘
                   │
                   └─→ Vuelve al paso 2
```

---

## 2. FLUJO DE VALIDACIÓN DE REGLAS LABORALES

```
┌─────────────────────┐
│ Reporte enviado o   │
│ a punto de aprobarse │
└──────────┬──────────┘
            │
            ▼
┌───────────────────────────┐
│ Validar Jornada Diaria    │
│ - Máximo 8h ordinarias   │
│ - Máximo 2h extras       │
└──────────┬────────────────┘
            │
            ├─→ ¿Válido? ──NO──→ ❌ Error: Excede límite diario
            │
            ▼ SÍ
┌───────────────────────────┐
│ Validar Jornada Semanal   │
│ - Máximo 44h/42h total   │
│ - Máximo 12h extras       │
└──────────┬────────────────┘
            │
            ├─→ ¿Válido? ──NO──→ ❌ Error: Excede límite semanal
            │
            ▼ SÍ
┌───────────────────────────┐
│ Identificar Tipo de Hora  │
│ - Nocturna (19:00-06:00)  │
│ - Dominical               │
│ - Festivo                 │
└──────────┬────────────────┘
            │
            ▼
┌───────────────────────────┐
│ Calcular Recargos         │
│ - Aplicar porcentajes     │
│ - Calcular montos         │
└──────────┬────────────────┘
            │
            ▼
┌───────────────────────────┐
│ ✅ Validación Exitosa      │
│ Reporte puede aprobarse   │
└───────────────────────────┘
```

---

## 3. FLUJO DE CONSOLIDACIÓN CONTABLE

```
┌─────────────────────┐
│ CONTABILIDAD        │
│ Selecciona período  │
└──────────┬──────────┘
            │
            ▼
┌───────────────────────────┐
│ Filtrar Reportes          │
│ - Solo APROBADOS          │
│ - Por período seleccionado│
└──────────┬────────────────┘
            │
            ├─→ Por Centro de Costo
            │       │
            │       ▼
            │   ┌──────────────────────────┐
            │   │ Agrupar por centro_cost_id│
            │   │ Sumar horas por tipo      │
            │   │ Calcular recargos totales │
            │   └──────────────────────────┘
            │
            ├─→ Por Proyecto
            │       │
            │       ▼
            │   ┌──────────────────────────┐
            │   │ Agrupar por project_id    │
            │   │ Sumar horas por tipo     │
            │   │ Calcular costos          │
            │   └──────────────────────────┘
            │
            ├─→ Por Empleado
            │       │
            │       ▼
            │   ┌──────────────────────────┐
            │   │ Agrupar por user_id       │
            │   │ Sumar horas por tipo     │
            │   │ Calcular costos          │
            │   └──────────────────────────┘
            │
            └─→ Por Período
                    │
                    ▼
                ┌──────────────────────────┐
                │ Agrupar por mes/quincena │
                │ Sumar horas totales      │
                │ Calcular costos totales  │
                └──────────────────────────┘
                            │
                            ▼
                ┌──────────────────────────┐
                │ Exportar a formato      │
                │ - Excel/CSV (Nómina)     │
                │ - Excel/PDF (Contable)  │
                └──────────────────────────┘
```

---

## 4. FLUJO DE AUTENTICACIÓN Y AUTORIZACIÓN

```
┌─────────────┐
│   Usuario   │
└──────┬──────┘
       │
       │ 1. Login (email + password)
       ▼
┌─────────────────────────┐
│ Backend valida           │
│ - Usuario existe         │
│ - Contraseña correcta    │
│ - Usuario activo         │
└──────┬──────────────────┘
       │
       ├─→ ¿Válido? ──NO──→ ❌ Error 401
       │
       ▼ SÍ
┌─────────────────────────┐
│ Generar Tokens           │
│ - Access Token (15 min)  │
│ - Refresh Token (7 días)  │
└──────┬───────────────────┘
       │
       ▼
┌─────────────────────────┐
│ Retornar tokens + user  │
│ + roles                 │
└──────┬──────────────────┘
       │
       │ 2. Cliente almacena tokens
       │
       │ 3. Request con Authorization header
       ▼
┌─────────────────────────┐
│ Middleware authenticate │
│ - Verificar JWT         │
│ - Obtener usuario       │
│ - Obtener roles         │
└──────┬──────────────────┘
       │
       ├─→ ¿Válido? ──NO──→ ❌ Error 401
       │
       ▼ SÍ
┌─────────────────────────┐
│ Middleware authorize     │
│ - Verificar rol permitido│
└──────┬──────────────────┘
       │
       ├─→ ¿Autorizado? ──NO──→ ❌ Error 403
       │
       ▼ SÍ
┌─────────────────────────┐
│ ✅ Acceso permitido      │
│ Ejecutar endpoint        │
└─────────────────────────┘
```

---

## 5. FLUJO DE AUDITORÍA

```
┌─────────────────────┐
│ Operación en sistema│
│ (Crear, Editar,     │
│  Aprobar, etc.)     │
└──────────┬──────────┘
            │
            ▼
┌───────────────────────────┐
│ Trigger de Base de Datos  │
│ (automático)              │
└──────────┬────────────────┘
            │
            ▼
┌───────────────────────────┐
│ Registrar en audit_logs    │
│ - Timestamp                │
│ - Usuario                  │
│ - IP                       │
│ - Acción                   │
│ - Entidad                  │
│ - Valores anterior/nuevo   │
└──────────┬─────────────────┘
            │
            ▼
┌───────────────────────────┐
│ Si es aprobación:          │
│ - Generar hash SHA-256     │
│ - Registrar en             │
│   approval_history         │
└───────────────────────────┘
            │
            ▼
┌───────────────────────────┐
│ ✅ Auditoría completa      │
│ Log inalterable            │
└───────────────────────────┘
```

---

## 6. FLUJO DE NOTIFICACIONES

```
┌─────────────────────┐
│ Evento en sistema   │
│ (Envío, Aprobación, │
│  Rechazo, etc.)      │
└──────────┬──────────┘
            │
            ▼
┌───────────────────────────┐
│ Identificar destinatario  │
│ - Empleado (si es su       │
│   reporte)                 │
│ - Director (si es reporte   │
│   de su equipo)            │
└──────────┬─────────────────┘
            │
            ▼
┌───────────────────────────┐
│ Generar notificación       │
│ - Tipo de evento           │
│ - Información relevante    │
│ - Plantilla de email       │
└──────────┬─────────────────┘
            │
            ▼
┌───────────────────────────┐
│ Enviar a cola de mensajes  │
│ (para alta disponibilidad) │
└──────────┬─────────────────┘
            │
            ▼
┌───────────────────────────┐
│ Enviar email               │
│ - SMTP                     │
│ - Notificación en app      │
└───────────────────────────┘
            │
            ▼
┌───────────────────────────┐
│ ✅ Notificación enviada    │
└───────────────────────────┘
```

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Estado**: Aprobado
