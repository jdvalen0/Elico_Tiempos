# Historias de Usuario - Sistema de Reporte de Tiempo

---

## 1. HISTORIAS DE USUARIO - PROFESIONAL/EMPLEADO

### HU-001: Como empleado, quiero registrar mis horas trabajadas
**Prioridad**: Crítica  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo seleccionar la fecha del reporte
- Puedo seleccionar el proyecto
- Puedo seleccionar el centro de costo
- Puedo seleccionar el tipo de hora (ordinaria, extra diurna, extra nocturna, dominical, festiva)
- Puedo ingresar la cantidad de horas (formato decimal)
- Puedo agregar observaciones opcionales
- Puedo guardar como borrador
- El sistema valida que las horas sean mayores a 0

**Tareas Técnicas**:
- Crear formulario de registro de horas
- Validar campos obligatorios
- Guardar en estado BORRADOR
- Integrar con API de reportes

---

### HU-002: Como empleado, quiero editar mis reportes en borrador
**Prioridad**: Alta  
**Estimación**: 3 puntos

**Criterios de Aceptación**:
- Puedo ver mis reportes en estado BORRADOR
- Puedo editar cualquier campo del reporte
- Puedo eliminar un reporte en borrador
- No puedo editar reportes enviados o aprobados
- Los cambios se guardan automáticamente

**Tareas Técnicas**:
- Listar reportes en borrador del usuario
- Formulario de edición
- Validar que solo el creador puede editar
- Bloquear edición si estado != BORRADOR

---

### HU-003: Como empleado, quiero enviar mi reporte a aprobación
**Prioridad**: Crítica  
**Estimación**: 3 puntos

**Criterios de Aceptación**:
- Puedo enviar un reporte en estado BORRADOR
- El sistema valida que todos los campos obligatorios estén completos
- El estado cambia a ENVIADO
- Se envía notificación automática a mi director
- Ya no puedo editar el reporte después de enviarlo
- Veo confirmación de envío exitoso

**Tareas Técnicas**:
- Validar campos obligatorios
- Cambiar estado a ENVIADO
- Enviar notificación por email
- Bloquear edición

---

### HU-004: Como empleado, quiero ver el estado de mis reportes
**Prioridad**: Alta  
**Estimación**: 2 puntos

**Criterios de Aceptación**:
- Puedo ver todos mis reportes
- Puedo filtrar por estado (BORRADOR, ENVIADO, APROBADO, RECHAZADO)
- Puedo filtrar por fecha
- Veo información del aprobador si está aprobado
- Veo motivo de rechazo si fue rechazado
- Puedo exportar mis reportes a Excel

**Tareas Técnicas**:
- Listar reportes del usuario
- Filtros por estado y fecha
- Mostrar información de aprobación/rechazo
- Exportación a Excel

---

### HU-005: Como empleado, quiero corregir un reporte rechazado
**Prioridad**: Alta  
**Estimación**: 3 puntos

**Criterios de Aceptación**:
- Puedo ver reportes rechazados con el motivo
- Puedo editar un reporte rechazado (vuelve a BORRADOR)
- Puedo reenviar después de corregir
- Veo el historial de rechazos

**Tareas Técnicas**:
- Cambiar estado RECHAZADO a BORRADOR
- Permitir edición
- Mostrar historial de rechazos

---

## 2. HISTORIAS DE USUARIO - DIRECTOR DE ÁREA

### HU-006: Como director, quiero ver reportes pendientes de mi equipo
**Prioridad**: Crítica  
**Estimación**: 3 puntos

**Criterios de Aceptación**:
- Veo solo reportes de empleados de mi equipo
- Veo reportes en estado ENVIADO
- Puedo filtrar por empleado, fecha, proyecto
- Veo información completa del reporte
- Puedo ordenar por fecha de envío

**Tareas Técnicas**:
- Consultar jerarquía de usuarios
- Filtrar reportes por director
- Listar con filtros y ordenamiento

---

### HU-007: Como director, quiero aprobar un reporte
**Prioridad**: Crítica  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo aprobar un reporte pendiente
- El sistema valida reglas laborales antes de aprobar
- El estado cambia a APROBADO
- Se genera hash digital del reporte
- Se registra fecha, hora, usuario, IP de aprobación
- Se envía notificación al empleado
- El reporte queda disponible para contabilidad
- No se puede modificar después de aprobado

**Tareas Técnicas**:
- Validar reglas laborales
- Cambiar estado a APROBADO
- Generar hash SHA-256
- Registrar en approval_history
- Enviar notificación
- Bloquear edición

---

### HU-008: Como director, quiero rechazar un reporte
**Prioridad**: Crítica  
**Estimación**: 4 puntos

**Criterios de Aceptación**:
- Puedo rechazar un reporte pendiente
- Debo ingresar un comentario obligatorio
- El estado cambia a RECHAZADO
- Se registra fecha, hora, usuario, IP, motivo
- Se envía notificación al empleado con el motivo
- El empleado puede corregir y reenviar

**Tareas Técnicas**:
- Validar comentario obligatorio
- Cambiar estado a RECHAZADO
- Registrar en approval_history
- Enviar notificación con motivo

---

### HU-009: Como director, quiero devolver un reporte para corrección
**Prioridad**: Alta  
**Estimación**: 3 puntos

**Criterios de Aceptación**:
- Puedo devolver un reporte para corrección
- Debo ingresar un comentario obligatorio
- El estado cambia a BORRADOR
- El empleado puede editar nuevamente
- Se envía notificación al empleado

**Tareas Técnicas**:
- Validar comentario obligatorio
- Cambiar estado ENVIADO a BORRADOR
- Registrar en approval_history
- Enviar notificación

---

### HU-010: Como director, quiero ver el historial de aprobaciones
**Prioridad**: Media  
**Estimación**: 2 puntos

**Criterios de Aceptación**:
- Puedo ver historial de aprobaciones/rechazos
- Veo fecha, hora, usuario, acción, comentarios
- Puedo filtrar por empleado, fecha, acción
- Puedo exportar el historial

**Tareas Técnicas**:
- Consultar approval_history
- Filtros y ordenamiento
- Exportación

---

## 3. HISTORIAS DE USUARIO - CONTABILIDAD/NÓMINA

### HU-011: Como contador, quiero ver solo reportes aprobados
**Prioridad**: Crítica  
**Estimación**: 2 puntos

**Criterios de Aceptación**:
- Solo veo reportes en estado APROBADO
- No puedo ver borradores, enviados o rechazados
- Puedo filtrar por período, centro de costo, proyecto, empleado
- Veo información completa del reporte
- Puedo ver el hash de aprobación

**Tareas Técnicas**:
- Filtrar por estado APROBADO
- Validar permisos de rol CONTABILIDAD
- Listar con filtros

---

### HU-012: Como contador, quiero consolidar horas por centro de costo
**Prioridad**: Crítica  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo seleccionar período (mensual, quincenal, semanal)
- Veo consolidación agrupada por centro de costo
- Veo suma de horas por tipo (ordinaria, extra, etc.)
- Veo cálculo de recargos totales
- Puedo exportar a Excel/CSV
- El formato es compatible con sistema de nómina

**Tareas Técnicas**:
- Consulta de consolidación por centro de costo
- Agrupación y sumas
- Cálculo de recargos
- Exportación a Excel/CSV

---

### HU-013: Como contador, quiero consolidar horas por proyecto
**Prioridad**: Alta  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo seleccionar período
- Veo consolidación agrupada por proyecto
- Veo suma de horas por tipo
- Veo cálculo de costos por proyecto
- Puedo exportar a Excel/CSV
- El formato es compatible con sistema contable

**Tareas Técnicas**:
- Consulta de consolidación por proyecto
- Agrupación y sumas
- Cálculo de costos
- Exportación

---

### HU-014: Como contador, quiero consolidar horas por empleado
**Prioridad**: Alta  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo seleccionar período
- Veo consolidación agrupada por empleado
- Veo suma de horas por tipo
- Veo cálculo de costos por empleado
- Puedo exportar a Excel/CSV
- El formato es compatible con sistema de nómina

**Tareas Técnicas**:
- Consulta de consolidación por empleado
- Agrupación y sumas
- Cálculo de costos
- Exportación

---

### HU-015: Como contador, quiero generar archivo para nómina
**Prioridad**: Crítica  
**Estimación**: 8 puntos

**Criterios de Aceptación**:
- Puedo seleccionar período
- Genero archivo en formato estándar (CSV/Excel/XML)
- El archivo incluye: empleado, horas ordinarias, horas extras, recargos
- El formato es compatible con sistema de nómina
- Puedo descargar el archivo
- El archivo tiene validación de integridad

**Tareas Técnicas**:
- Generar archivo en formato estándar
- Incluir todas las horas y recargos
- Validación de formato
- Descarga segura

---

### HU-016: Como contador, quiero generar reporte contable
**Prioridad**: Alta  
**Estimación**: 8 puntos

**Criterios de Aceptación**:
- Puedo seleccionar período
- Genero reporte con clasificación de costos directos e indirectos
- Incluye imputación por centro de costo
- Incluye imputación por proyecto
- El formato es compatible con NIIF
- Puedo exportar a Excel/PDF
- Incluye soporte documental para auditoría

**Tareas Técnicas**:
- Clasificación de costos
- Imputación por centro de costo y proyecto
- Generación de reporte Excel/PDF
- Formato compatible NIIF

---

### HU-017: Como contador, quiero generar reporte consolidado mensual
**Prioridad**: Alta  
**Estimación**: 8 puntos

**Criterios de Aceptación**:
- Puedo seleccionar mes
- Veo resumen por centro de costo
- Veo resumen por proyecto
- Veo resumen por empleado
- Incluye gráficos y estadísticas
- Puedo exportar a PDF/Excel
- Incluye comparativas con meses anteriores

**Tareas Técnicas**:
- Consultas de consolidación
- Generación de gráficos
- Exportación PDF/Excel
- Comparativas

---

## 4. HISTORIAS DE USUARIO - ADMINISTRADOR

### HU-018: Como administrador, quiero gestionar usuarios
**Prioridad**: Alta  
**Estimación**: 8 puntos

**Criterios de Aceptación**:
- Puedo crear nuevos usuarios
- Puedo editar información de usuarios
- Puedo asignar roles a usuarios
- Puedo activar/desactivar usuarios
- Puedo resetear contraseñas
- Puedo ver historial de accesos

**Tareas Técnicas**:
- CRUD de usuarios
- Asignación de roles
- Gestión de estado activo/inactivo
- Reset de contraseñas

---

### HU-019: Como administrador, quiero gestionar jerarquía (director-empleado)
**Prioridad**: Alta  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo asignar empleados a directores
- Puedo quitar asignaciones
- Puedo ver la estructura jerárquica
- Puedo exportar la jerarquía

**Tareas Técnicas**:
- CRUD de user_hierarchy
- Visualización de jerarquía
- Exportación

---

### HU-020: Como administrador, quiero gestionar centros de costo
**Prioridad**: Alta  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo crear centros de costo
- Puedo editar información
- Puedo activar/desactivar
- Puedo ver historial de cambios

**Tareas Técnicas**:
- CRUD de centers_cost
- Gestión de estado activo/inactivo

---

### HU-021: Como administrador, quiero gestionar proyectos
**Prioridad**: Alta  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo crear proyectos
- Puedo editar información
- Puedo asignar a centros de costo
- Puedo definir fechas de inicio y fin
- Puedo activar/desactivar

**Tareas Técnicas**:
- CRUD de projects
- Asignación a centros de costo
- Gestión de fechas y estado

---

### HU-022: Como administrador, quiero gestionar parámetros laborales
**Prioridad**: Alta  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo editar porcentajes de recargos
- Puedo editar topes legales
- Puedo editar valores de hora ordinaria
- Veo historial de cambios
- El sistema valida rangos legales

**Tareas Técnicas**:
- CRUD de labor_parameters
- Validación de rangos legales
- Historial de cambios

---

### HU-023: Como administrador, quiero ver logs de auditoría
**Prioridad**: Alta  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Puedo ver todos los logs de auditoría
- Puedo filtrar por usuario, acción, entidad, fecha
- Puedo exportar logs
- Los logs no son alterables

**Tareas Técnicas**:
- Consulta de audit_logs
- Filtros avanzados
- Exportación
- Protección de integridad

---

## 5. HISTORIAS DE USUARIO - SISTEMA

### HU-024: El sistema debe validar reglas laborales automáticamente
**Prioridad**: Crítica  
**Estimación**: 8 puntos

**Criterios de Aceptación**:
- Valida jornada máxima diaria (8h)
- Valida jornada máxima semanal (44h h. Jul 14 / 42h d. Jul 15)
- Valida límite horas extras diarias (2h)
- Valida límite horas extras semanales (12h)
- Identifica automáticamente trabajo nocturno (Desde las 19:00)
- Identifica automáticamente días dominicales/festivos
- Muestra alertas cuando se exceden límites o se reportan horas ordinarias > 8h

**Tareas Técnicas**:
- Motor de reglas laborales
- Validaciones automáticas
- Cálculo de recargos
- Alertas

---

### HU-025: El sistema debe calcular recargos automáticamente
**Prioridad**: Crítica  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Calcula recargo nocturno (35%)
- Calcula recargo dominical/festivo (80% Ene-Jun / 90% Jul-Dic)
- Calcula hora extra diurna (25%)
- Calcula hora extra nocturna (75%)
- Calcula hora extra dominical/festiva (100%)
- Usa parámetros configurables
- Soporta recargos acumulativos (ej. Nocturno + Dominical)

**Tareas Técnicas**:
- Motor de cálculo de recargos
- Integración con parámetros
- Aplicación automática

---

### HU-026: El sistema debe enviar notificaciones automáticas
**Prioridad**: Alta  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Envía email cuando se envía reporte a aprobación
- Envía email cuando se aprueba reporte
- Envía email cuando se rechaza reporte
- Envía email cuando se devuelve para corrección
- Las notificaciones incluyen información relevante
- Se puede configurar plantillas de email

**Tareas Técnicas**:
- Sistema de notificaciones
- Cola de mensajes
- Plantillas de email
- Integración con servicio de email

---

### HU-027: El sistema debe registrar todas las operaciones en auditoría
**Prioridad**: Crítica  
**Estimación**: 5 puntos

**Criterios de Aceptación**:
- Registra creación de reportes
- Registra edición de reportes
- Registra aprobaciones
- Registra rechazos
- Registra accesos al sistema
- Registra intentos fallidos
- Incluye timestamp, usuario, IP
- Los logs no son alterables

**Tareas Técnicas**:
- Triggers de base de datos
- Registro en audit_logs
- Protección de integridad

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Total Historias**: 27  
**Total Estimación**: ~150 puntos
