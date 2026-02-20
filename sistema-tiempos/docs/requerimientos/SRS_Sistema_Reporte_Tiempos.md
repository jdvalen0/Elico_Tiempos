# SRS - Sistema Empresarial de Reporte de Tiempo con Flujo de Aprobación Obligatorio
## Versión 1.0 - Colombia 2026

---

## 1. INTRODUCCIÓN

### 1.1 Propósito
Este documento describe los requerimientos funcionales y no funcionales del Sistema Empresarial de Reporte de Tiempo con Flujo de Aprobación Obligatorio, diseñado para cumplir con la legislación laboral colombiana vigente en 2026 y facilitar la integración con sistemas de nómina y contabilidad.

### 1.2 Alcance
El sistema permite a los empleados reportar horas trabajadas, requiere aprobación jerárquica obligatoria, y consolida la información para uso contable y de nómina, garantizando trazabilidad completa y cumplimiento legal.

### 1.3 Definiciones, Acrónimos y Abreviaciones
- **SRS**: Software Requirements Specification
- **RBAC**: Role-Based Access Control
- **API**: Application Programming Interface
- **JWT**: JSON Web Token
- **NIIF**: Normas Internacionales de Información Financiera
- **UGPP**: Unidad de Gestión Pensional y Parafiscales
- **RBAC**: Control de Acceso Basado en Roles

---

## 2. DESCRIPCIÓN GENERAL

### 2.1 Perspectiva del Producto
Sistema web empresarial accesible desde intranet o nube privada, con arquitectura en capas que separa frontend, backend, base de datos y motor de reglas de negocio.

### 2.2 Funciones del Producto
1. Registro de horas trabajadas por empleado
2. Flujo de aprobación jerárquico obligatorio
3. Validación automática de reglas laborales
4. Consolidación contable automática
5. Generación de reportes para nómina
6. Auditoría y trazabilidad completa
7. Control de acceso por roles

### 2.3 Características del Usuario
- **Profesional/Empleado**: Registra y envía reportes de tiempo
- **Director de Área**: Aprueba o rechaza reportes de su equipo
- **Contabilidad/Nómina**: Consolida y procesa reportes aprobados
- **Administrador**: Gestiona usuarios, roles y parámetros del sistema

### 2.4 Restricciones
- Solo reportes aprobados pueden llegar a contabilidad
- No se puede modificar reportes después de aprobación
- Cumplimiento obligatorio con Ley 1581 de 2012 (Protección de Datos)
- Cumplimiento con legislación laboral colombiana vigente
- Acceso solo desde red corporativa

---

## 3. REQUERIMIENTOS FUNCIONALES

### 3.1 Gestión de Usuarios y Autenticación

#### RF-001: Autenticación de Usuarios
- **Prioridad**: Crítica
- **Descripción**: El sistema debe autenticar usuarios mediante OAuth2 + JWT
- **Criterios de Aceptación**:
  - Login con usuario y contraseña
  - Generación de token JWT con expiración
  - Renovación automática de tokens
  - Logout seguro
  - Bloqueo de cuenta tras intentos fallidos

#### RF-002: Control de Acceso por Roles (RBAC)
- **Prioridad**: Crítica
- **Descripción**: El sistema debe controlar acceso basado en roles
- **Criterios de Aceptación**:
  - Roles: Profesional, Director, Contabilidad, Administrador
  - Permisos específicos por rol
  - Validación de permisos en cada operación
  - Registro de intentos de acceso no autorizado

### 3.2 Gestión de Reportes de Tiempo

#### RF-003: Registro de Horas por Empleado
- **Prioridad**: Crítica
- **Descripción**: El empleado debe poder registrar horas trabajadas
- **Criterios de Aceptación**:
  - Selección de fecha
  - Selección de proyecto
  - Selección de centro de costo
  - Selección de tipo de jornada
  - Selección de tipo de hora (ordinaria, extra diurna, extra nocturna, dominical, festiva)
  - Registro de cantidad de horas
  - Campo de observaciones opcional
  - Validación de formato de horas (decimal)
  - Guardado como borrador antes de enviar

#### RF-004: Edición de Reportes en Borrador
- **Prioridad**: Alta
- **Descripción**: El empleado puede editar reportes en estado borrador
- **Criterios de Aceptación**:
  - Solo el creador puede editar borradores
  - No se puede editar después de enviar
  - Historial de cambios en borrador

#### RF-005: Envío de Reporte a Aprobación
- **Prioridad**: Crítica
- **Descripción**: El empleado envía el reporte a su director para aprobación
- **Criterios de Aceptación**:
  - Cambio de estado a "Enviado"
  - Notificación automática al director
  - Bloqueo de edición del reporte
  - Validación de campos obligatorios antes de enviar

### 3.3 Flujo de Aprobación

#### RF-006: Visualización de Reportes Pendientes
- **Prioridad**: Crítica
- **Descripción**: El director debe ver reportes pendientes de su equipo
- **Criterios de Aceptación**:
  - Lista filtrada por equipo del director
  - Estado "Enviado" visible
  - Información completa del reporte
  - Filtros por fecha, empleado, proyecto

#### RF-007: Aprobación de Reporte
- **Prioridad**: Crítica
- **Descripción**: El director puede aprobar un reporte
- **Criterios de Aceptación**:
  - Cambio de estado a "Aprobado"
  - Registro de fecha, hora, IP, usuario aprobador
  - Notificación al empleado
  - Disponibilidad automática para contabilidad
  - Generación de hash para integridad

#### RF-008: Rechazo de Reporte
- **Prioridad**: Crítica
- **Descripción**: El director puede rechazar un reporte
- **Criterios de Aceptación**:
  - Comentario obligatorio al rechazar
  - Cambio de estado a "Rechazado"
  - Notificación al empleado con motivo
  - El empleado puede corregir y reenviar

#### RF-009: Devolución para Corrección
- **Prioridad**: Alta
- **Descripción**: El director puede devolver un reporte para corrección
- **Criterios de Aceptación**:
  - Comentario obligatorio
  - Cambio de estado a "Borrador"
  - El empleado puede editar nuevamente
  - Notificación al empleado

### 3.4 Validaciones y Reglas de Negocio

#### RF-010: Validación de Reglas Laborales
- **Prioridad**: Crítica
- **Descripción**: El sistema debe validar automáticamente reglas laborales (Leyes 2101 y 2466)
- **Criterios de Aceptación**:
  - Jornada máxima diaria (8 horas ordinarias)
  - Jornada máxima semanal (44 horas h. Jul 14 / 42 horas d. Jul 15)
  - Límite de horas extras (máximo 2 horas diarias, 12 semanales)
  - Validación de recargos nocturnos desde las 19:00
  - Alertas por excesos y bloqueos de horas ordinarias > 8h

#### RF-011: Cálculo Automático de Recargos
- **Prioridad**: Crítica
- **Descripción**: El sistema calcula recargos legales automáticamente (Ley 2466 de 2025)
- **Criterios de Aceptación**:
  - Recargo nocturno (35% desde las 19:00)
  - Recargo dominical/festivo (80% Ene-Jun / 90% Jul-Dic)
  - Hora extra diurna (25% sobre hora ordinaria)
  - Hora extra nocturna (75% sobre hora ordinaria)
  - Hora extra dominical/festiva (100% sobre hora ordinaria)

### 3.5 Módulo Contable

#### RF-012: Visualización de Reportes Aprobados
- **Prioridad**: Crítica
- **Descripción**: Contabilidad solo ve reportes aprobados
- **Criterios de Aceptación**:
  - Filtro automático por estado "Aprobado"
  - No puede ver borradores, enviados o rechazados
  - Información completa del reporte
  - Filtros por período, centro de costo, proyecto

#### RF-013: Consolidación por Centro de Costo
- **Prioridad**: Crítica
- **Descripción**: Contabilidad consolida horas por centro de costo
- **Criterios de Aceptación**:
  - Agrupación por centro de costo
  - Suma de horas por tipo
  - Cálculo de costos laborales
  - Exportación a Excel/CSV

#### RF-014: Consolidación por Proyecto
- **Prioridad**: Alta
- **Descripción**: Contabilidad consolida horas por proyecto
- **Criterios de Aceptación**:
  - Agrupación por proyecto
  - Suma de horas por tipo
  - Cálculo de costos por proyecto
  - Exportación a Excel/CSV

#### RF-015: Consolidación por Profesional
- **Prioridad**: Alta
- **Descripción**: Contabilidad consolida horas por profesional
- **Criterios de Aceptación**:
  - Agrupación por empleado
  - Suma de horas por tipo
  - Cálculo de costos por empleado
  - Exportación a Excel/CSV

#### RF-016: Consolidación por Período
- **Prioridad**: Crítica
- **Descripción**: Contabilidad consolida horas por período
- **Criterios de Aceptación**:
  - Agrupación mensual, quincenal, semanal
  - Suma de horas por tipo
  - Cálculo de costos totales
  - Exportación a Excel/CSV

#### RF-017: Generación de Archivo para Nómina
- **Prioridad**: Crítica
- **Descripción**: El sistema genera archivo compatible con sistema de nómina
- **Criterios de Aceptación**:
  - Formato estándar (CSV, Excel, XML)
  - Incluye horas ordinarias y extras
  - Incluye recargos calculados
  - Validación de integridad del archivo

#### RF-018: Generación de Reporte Contable
- **Prioridad**: Alta
- **Descripción**: El sistema genera reporte contable bajo NIIF
- **Criterios de Aceptación**:
  - Clasificación de costos directos e indirectos
  - Imputación por centro de costo
  - Imputación por proyecto
  - Soporte documental para auditoría

#### RF-019: Generación de Reporte Consolidado Mensual
- **Prioridad**: Alta
- **Descripción**: El sistema genera reporte mensual consolidado
- **Criterios de Aceptación**:
  - Resumen por centro de costo
  - Resumen por proyecto
  - Resumen por empleado
  - Gráficos y estadísticas
  - Exportación a PDF/Excel

### 3.6 Auditoría y Trazabilidad

#### RF-020: Registro de Cambios
- **Prioridad**: Crítica
- **Descripción**: El sistema registra todos los cambios
- **Criterios de Aceptación**:
  - Timestamp de cada cambio
  - Usuario que realizó el cambio
  - IP desde donde se realizó
  - Valor anterior y nuevo
  - Tipo de operación

#### RF-021: Log de Aprobaciones
- **Prioridad**: Crítica
- **Descripción**: El sistema registra todas las aprobaciones
- **Criterios de Aceptación**:
  - Fecha y hora de aprobación
  - Usuario aprobador
  - IP de aprobación
  - Hash del reporte aprobado
  - No alterabilidad posterior

#### RF-022: Log de Intentos Fallidos
- **Prioridad**: Alta
- **Descripción**: El sistema registra intentos de acceso no autorizado
- **Criterios de Aceptación**:
  - Timestamp del intento
  - Usuario/IP del intento
  - Tipo de operación intentada
  - Razón del rechazo

#### RF-023: Control de Sesiones
- **Prioridad**: Alta
- **Descripción**: El sistema controla sesiones de usuario
- **Criterios de Aceptación**:
  - Expiración de sesión por inactividad
  - Máximo de sesiones concurrentes
  - Registro de inicio y fin de sesión
  - Cierre forzado de sesiones

### 3.7 Gestión de Parámetros

#### RF-024: Gestión de Parámetros Laborales
- **Prioridad**: Alta
- **Descripción**: Contabilidad puede gestionar parámetros laborales
- **Criterios de Aceptación**:
  - Edición de porcentajes de recargos
  - Edición de topes legales
  - Edición de valores de hora ordinaria
  - Historial de cambios de parámetros
  - Validación de rangos legales

#### RF-025: Gestión de Centros de Costo
- **Prioridad**: Alta
- **Descripción**: Administrador gestiona centros de costo
- **Criterios de Aceptación**:
  - CRUD de centros de costo
  - Asignación a proyectos
  - Activo/Inactivo
  - Historial de cambios

#### RF-026: Gestión de Proyectos
- **Prioridad**: Alta
- **Descripción**: Administrador gestiona proyectos
- **Criterios de Aceptación**:
  - CRUD de proyectos
  - Asignación a centros de costo
  - Asignación de empleados
  - Fechas de inicio y fin
  - Activo/Inactivo

---

## 4. REQUERIMIENTOS NO FUNCIONALES

### 4.1 Rendimiento
- Tiempo de respuesta de API < 200ms (p95)
- Carga de página inicial < 2 segundos
- Soporte para 1000+ usuarios concurrentes
- Procesamiento de reportes en tiempo real

### 4.2 Seguridad
- Encriptación de datos en tránsito (HTTPS/TLS 1.3)
- Encriptación de datos sensibles en reposo
- Autenticación multifactor opcional
- Protección contra SQL Injection
- Protección contra XSS
- Protección contra CSRF
- Validación de entrada en todas las capas

### 4.3 Disponibilidad
- Disponibilidad 99.5% (uptime)
- Backup diario automático
- Recuperación ante desastres (RTO < 4 horas)
- Monitoreo y alertas proactivas

### 4.4 Escalabilidad
- Arquitectura horizontalmente escalable
- Base de datos con capacidad de crecimiento
- Caché para consultas frecuentes
- CDN para assets estáticos

### 4.5 Usabilidad
- Interfaz intuitiva y responsive
- Soporte para navegadores modernos (Chrome, Firefox, Edge)
- Accesibilidad WCAG 2.1 nivel AA
- Mensajes de error claros y útiles

### 4.6 Mantenibilidad
- Código documentado y comentado
- Arquitectura modular
- Tests unitarios y de integración
- Logging estructurado

### 4.7 Cumplimiento Legal
- Cumplimiento con Ley 1581 de 2012 (Protección de Datos)
- Cumplimiento con legislación laboral colombiana
- Retención de registros según normativa
- Soporte para auditorías externas

---

## 5. INTERFACES EXTERNAS

### 5.1 Sistema de Nómina
- Integración mediante archivo plano (CSV/Excel/XML)
- Formato estándar definido
- Validación de integridad

### 5.2 Sistema Contable
- Integración mediante API REST o archivo plano
- Formato compatible con NIIF
- Sincronización automática o manual

### 5.3 Sistema de Correo
- Envío de notificaciones por email
- Plantillas personalizables
- Cola de mensajes para alta disponibilidad

### 5.4 Directorio Activo / LDAP
- Integración opcional para autenticación
- Sincronización de usuarios
- Mapeo de roles

---

## 6. MODELO DE DATOS

Ver documento: `database/modelo_entidad_relacion.md`

---

## 7. DIAGRAMAS DE FLUJO

Ver documento: `docs/arquitectura/diagramas_flujo.md`

---

## 8. HISTORIAS DE USUARIO

Ver documento: `docs/requerimientos/historias_usuario.md`

---

## 9. MATRIZ DE RIESGOS

Ver documento: `docs/requerimientos/matriz_riesgos.md`

---

## 10. ROADMAP DE DESARROLLO

Ver documento: `docs/requerimientos/roadmap_desarrollo.md`

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Autor**: Equipo de Desarrollo  
**Estado**: Aprobado
