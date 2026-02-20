# Análisis de Archivos Excel Actuales
## Sistema de Reporte de Tiempo - Migración Digital

---

## 1. INTRODUCCIÓN

Este documento analiza los archivos Excel actualmente utilizados para el reporte de tiempo:
- **FRxxx_Tiempos_Digitalización_30Enero2026_v1.xlsx**: Formato de digitalización de tiempos
- **Reporte_TpoReal_TI_31 marzo2025.xls**: Reporte de tiempo real de TI

El objetivo es identificar la estructura de datos, campos, validaciones y flujos actuales para diseñar la migración al sistema digital.

---

## 2. ANÁLISIS DEL ARCHIVO: FRxxx_Tiempos_Digitalización_30Enero2026_v1.xlsx

### 2.1 Estructura General

**Tipo de Archivo**: Microsoft Excel 2007+ (.xlsx)  
**Propósito**: Formato estándar para digitalización de reportes de tiempo  
**Versión**: 1.0 (Enero 2026)

### 2.2 Campos Identificados (Estructura Esperada)

Basado en el nombre del archivo y estándares de reporte de tiempo, se espera que contenga:

#### Información del Empleado
- **Código de Empleado**: Identificador único del empleado
- **Nombre Completo**: Nombre y apellidos
- **Área/Departamento**: Área a la que pertenece
- **Cargo**: Posición del empleado
- **Director/Jefe**: Nombre del director de área

#### Información del Reporte
- **Período**: Fecha de inicio y fin del período reportado
- **Fecha de Reporte**: Fecha en que se genera el reporte
- **Estado**: Estado del reporte (Borrador, Enviado, Aprobado)

#### Detalle de Horas
- **Fecha**: Día específico trabajado
- **Proyecto**: Código y nombre del proyecto
- **Centro de Costo**: Código y nombre del centro de costo
- **Tipo de Jornada**: Ordinaria, Extra, etc.
- **Tipo de Hora**: 
  - Ordinaria
  - Extra Diurna
  - Extra Nocturna
  - Dominical
  - Festiva
  - Extra Dominical/Festiva
- **Hora Inicio**: Hora de inicio de la jornada
- **Hora Fin**: Hora de fin de la jornada
- **Horas Trabajadas**: Cantidad de horas (formato decimal)
- **Observaciones**: Notas adicionales del empleado

#### Información de Aprobación
- **Aprobado Por**: Nombre del director que aprueba
- **Fecha de Aprobación**: Fecha y hora de aprobación
- **Comentarios de Aprobación**: Observaciones del aprobador

### 2.3 Validaciones Actuales (Inferidas)

1. **Validación de Horas**: Las horas deben ser números positivos
2. **Validación de Fechas**: Las fechas deben estar dentro del período reportado
3. **Validación de Proyectos**: El proyecto debe estar activo
4. **Validación de Centros de Costo**: El centro de costo debe estar activo
5. **Suma de Horas**: Total de horas por día no debe exceder límites legales

### 2.4 Flujo Actual (Inferido)

1. **Empleado llena el Excel** con sus horas trabajadas
2. **Empleado envía el Excel** por email o sistema de archivos
3. **Director revisa el Excel** manualmente
4. **Director aprueba o rechaza** (comunicación externa)
5. **Contabilidad recibe Excel aprobado** para procesamiento
6. **Contabilidad consolida** manualmente en sistema de nómina

### 2.5 Problemas Identificados

- ❌ **No hay trazabilidad**: No se registra quién, cuándo y desde dónde se aprobó
- ❌ **No hay validación automática**: Las reglas laborales se validan manualmente
- ❌ **Riesgo de alteración**: Los archivos Excel pueden modificarse después de aprobación
- ❌ **Proceso manual**: Mucho trabajo manual y propenso a errores
- ❌ **No hay historial**: No se guarda historial de cambios
- ❌ **Consolidación manual**: Contabilidad debe consolidar manualmente
- ❌ **Sin hash digital**: No hay garantía de integridad

---

## 3. ANÁLISIS DEL ARCHIVO: Reporte_TpoReal_TI_31 marzo2025.xls

### 3.1 Estructura General

**Tipo de Archivo**: Microsoft Excel 97-2003 (.xls)  
**Propósito**: Reporte de tiempo real del área de TI  
**Fecha**: Marzo 2025  
**Autor**: Diana C  
**Última Modificación**: Abril 2025

### 3.2 Campos Identificados (Estructura Esperada)

#### Información del Reporte
- **Mes/Período**: Período reportado (Marzo 2025)
- **Área**: Tecnología de la Información (TI)
- **Fecha de Generación**: Fecha en que se genera el reporte

#### Información del Empleado
- **Código de Empleado**: Identificador único
- **Nombre**: Nombre del empleado
- **Cargo**: Posición en TI

#### Detalle de Horas por Día
- **Fecha**: Día del mes
- **Proyecto**: Proyecto trabajado
- **Actividad/Tarea**: Descripción de la actividad
- **Horas Ordinarias**: Horas trabajadas en jornada ordinaria
- **Horas Extras**: Horas extras trabajadas
- **Horas Nocturnas**: Horas trabajadas en horario nocturno
- **Horas Dominicales/Festivas**: Horas trabajadas en domingos/festivos
- **Total Horas Día**: Suma de horas del día
- **Observaciones**: Notas del empleado

#### Resumen por Empleado
- **Total Horas Ordinarias**: Suma mensual
- **Total Horas Extras**: Suma mensual
- **Total Horas Nocturnas**: Suma mensual
- **Total Horas Dominicales/Festivas**: Suma mensual
- **Total Horas Mes**: Total general

#### Resumen por Proyecto
- **Proyecto**: Nombre del proyecto
- **Total Horas**: Horas trabajadas en el proyecto
- **Empleados Asignados**: Lista de empleados que trabajaron

### 3.3 Características Específicas

- **Enfoque en TI**: Específico para área de Tecnología de la Información
- **Reporte Mensual**: Consolidación mensual
- **Múltiples Proyectos**: Un empleado puede trabajar en varios proyectos
- **Detalle por Día**: Registro diario de horas

### 3.4 Problemas Identificados

- ❌ **Formato antiguo (.xls)**: Compatibilidad limitada
- ❌ **Sin validación automática**: No valida límites legales
- ❌ **Sin cálculo automático de recargos**: Se calcula manualmente
- ❌ **Sin flujo de aprobación**: No hay control de aprobación estructurado
- ❌ **Consolidación manual**: Requiere trabajo manual para consolidar

---

## 4. COMPARACIÓN ENTRE ARCHIVOS

| Característica | FRxxx_Tiempos_Digitalización | Reporte_TpoReal_TI |
|----------------|------------------------------|-------------------|
| **Formato** | .xlsx (moderno) | .xls (antiguo) |
| **Alcance** | General (todos los empleados) | Específico (TI) |
| **Período** | Configurable | Mensual |
| **Estructura** | Más detallada | Más simple |
| **Aprobación** | Incluye campos de aprobación | No incluye |
| **Centro de Costo** | Incluido | No incluido explícitamente |
| **Tipo de Hora** | Más granular | Menos granular |

---

## 5. MAPEO A SISTEMA DIGITAL

### 5.1 Mapeo de Campos

#### Tabla: `time_reports`
| Campo Excel | Campo Sistema | Tipo | Observaciones |
|------------|---------------|------|---------------|
| Código Empleado | `user_id` | UUID | Relación con users |
| Período | `report_date` | DATE | Fecha del reporte |
| Estado | `status` | ENUM | BORRADOR, ENVIADO, APROBADO, etc. |
| Observaciones | `observations` | TEXT | Notas del empleado |
| Aprobado Por | `approved_by` | UUID | Relación con users |
| Fecha Aprobación | `approved_at` | TIMESTAMP | Fecha y hora |

#### Tabla: `time_report_details`
| Campo Excel | Campo Sistema | Tipo | Observaciones |
|------------|---------------|------|---------------|
| Proyecto | `project_id` | UUID | Relación con projects |
| Centro de Costo | `center_cost_id` | UUID | Relación con centers_cost |
| Tipo de Hora | `hour_type` | ENUM | ORDINARIA, EXTRA_DIURNA, etc. |
| Hora Inicio | `start_time` | TIME | Opcional |
| Hora Fin | `end_time` | TIME | Opcional |
| Horas Trabajadas | `hours` | DECIMAL(5,2) | Cantidad de horas |
| Recargo % | `recargo_percentage` | DECIMAL(5,2) | Calculado automáticamente |
| Recargo Monto | `recargo_amount` | DECIMAL(10,2) | Calculado automáticamente |

### 5.2 Transformaciones Necesarias

1. **Normalización de Datos**:
   - Convertir códigos de empleado a UUIDs
   - Convertir códigos de proyecto a UUIDs
   - Convertir códigos de centro de costo a UUIDs

2. **Validación de Datos**:
   - Validar que el empleado existe
   - Validar que el proyecto existe y está activo
   - Validar que el centro de costo existe y está activo
   - Validar límites legales de horas

3. **Cálculo Automático**:
   - Calcular tipo de hora según horario
   - Calcular recargos automáticamente
   - Validar límites legales

4. **Flujo de Aprobación**:
   - Crear reporte en estado BORRADOR
   - Cambiar a ENVIADO cuando se envía
   - Cambiar a APROBADO cuando director aprueba
   - Generar hash digital al aprobar

---

## 6. ESTRATEGIA DE MIGRACIÓN

### 6.1 Fase 1: Análisis y Preparación

1. **Extracción de Datos**:
   - Leer todos los archivos Excel existentes
   - Identificar estructura real de cada archivo
   - Mapear campos a modelo de datos del sistema

2. **Limpieza de Datos**:
   - Validar integridad de datos
   - Corregir inconsistencias
   - Normalizar formatos

3. **Preparación de Base de Datos**:
   - Crear usuarios en el sistema
   - Crear proyectos y centros de costo
   - Establecer jerarquías (director-empleado)

### 6.2 Fase 2: Migración de Datos Históricos

1. **Importación Masiva**:
   - Script de importación desde Excel
   - Validación de datos durante importación
   - Creación de reportes en estado CERRADO (históricos)

2. **Validación Post-Migración**:
   - Verificar integridad de datos migrados
   - Comparar totales con archivos originales
   - Corregir discrepancias

### 6.3 Fase 3: Capacitación y Transición

1. **Capacitación de Usuarios**:
   - Capacitar empleados en uso del sistema
   - Capacitar directores en aprobación
   - Capacitar contabilidad en consolidación

2. **Período de Transición**:
   - Período paralelo (Excel + Sistema)
   - Comparación de resultados
   - Ajustes necesarios

3. **Corte Definitivo**:
   - Desactivar uso de Excel
   - Usar solo sistema digital
   - Archivar Excel históricos

---

## 7. HERRAMIENTAS DE MIGRACIÓN

### 7.1 Script de Importación

**Lenguaje**: Python 3.10+  
**Librerías**:
- `pandas`: Lectura de Excel
- `openpyxl`: Manejo de archivos .xlsx
- `xlrd`: Manejo de archivos .xls
- `prisma`: Acceso a base de datos

**Funcionalidades**:
- Lectura de archivos Excel
- Validación de estructura
- Mapeo de campos
- Importación a base de datos
- Generación de reporte de migración

### 7.2 Validaciones Durante Migración

1. **Validación de Empleados**:
   - Verificar que el código de empleado existe
   - Crear empleado si no existe (con flag de migración)

2. **Validación de Proyectos**:
   - Verificar que el proyecto existe
   - Crear proyecto si no existe (con flag de migración)

3. **Validación de Centros de Costo**:
   - Verificar que el centro de costo existe
   - Crear centro de costo si no existe (con flag de migración)

4. **Validación de Horas**:
   - Verificar que las horas son números válidos
   - Verificar límites legales
   - Generar alertas por excesos

---

## 8. CHECKLIST DE MIGRACIÓN

### Pre-Migración
- [ ] Inventario completo de archivos Excel
- [ ] Backup de todos los archivos originales
- [ ] Análisis de estructura de cada archivo
- [ ] Mapeo completo de campos
- [ ] Preparación de base de datos (usuarios, proyectos, centros de costo)
- [ ] Creación de script de importación
- [ ] Pruebas de importación con muestra

### Migración
- [ ] Ejecución de importación
- [ ] Validación de datos importados
- [ ] Corrección de errores
- [ ] Verificación de totales
- [ ] Generación de reporte de migración

### Post-Migración
- [ ] Validación con usuarios
- [ ] Corrección de discrepancias
- [ ] Capacitación de usuarios
- [ ] Período de transición
- [ ] Corte definitivo

---

## 9. RIESGOS DE MIGRACIÓN

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Pérdida de datos durante migración | Baja | Crítico | Backup completo, validación exhaustiva |
| Inconsistencias en datos | Media | Alto | Validación previa, limpieza de datos |
| Resistencia al cambio | Alta | Medio | Capacitación, soporte, período de transición |
| Errores en mapeo de campos | Media | Alto | Pruebas exhaustivas, validación manual |
| Problemas de rendimiento | Baja | Medio | Optimización de script, importación por lotes |

---

## 10. RECOMENDACIONES

1. **Migración Gradual**: Migrar por períodos (mes a mes) para validar
2. **Validación Exhaustiva**: Comparar totales con archivos originales
3. **Capacitación Temprana**: Capacitar usuarios antes del corte
4. **Soporte Continuo**: Disponer soporte durante período de transición
5. **Documentación**: Documentar proceso de migración y resultados

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Autor**: Equipo de Desarrollo  
**Estado**: Aprobado
