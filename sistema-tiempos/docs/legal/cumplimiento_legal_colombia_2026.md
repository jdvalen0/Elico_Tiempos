# Cumplimiento Legal - Sistema de Reporte de Tiempo
## Legislación Laboral Colombiana 2026

---

## 1. LEGISLACIÓN LABORAL COLOMBIANA

### 1.1 Jornada de Trabajo

#### Jornada Máxima Legal
- **Artículo 159 del Código Sustantivo del Trabajo (CST) y Ley 2101 de 2021**: La jornada ordinaria máxima se reduce gradualmente: 44 horas semanales (hasta Jul 14, 2026) y 42 horas semanales (desde Jul 15, 2026).
- **Validación Requerida**: El sistema debe validar dinámicamente según la fecha del reporte.

#### Horas Extras
- **Artículo 159 CST**: Máximo 2 horas extras diarias.
- **Artículo 160 CST**: Máximo 12 horas extras semanales.
- **Artículo 161 CST**: Recargo del 25% sobre el valor de la hora ordinaria para horas extras diurnas.
- **Validación Requerida**: Control automático de límites y cálculo de recargos.

#### Trabajo Nocturno
- **Artículo 160 CST y Ley 2466 de 2025**: Trabajo nocturno es entre las **19:00 (7:00 PM)** y las **06:00 (6:00 AM)**.
- **Artículo 169 CST**: Recargo del 35% sobre el valor de la hora ordinaria.
- **Validación Requerida**: Identificación automática desde las 19:00.

#### Trabajo Dominical y Festivo
- **Artículo 179 CST**: Recargo del 75% sobre el valor de la hora ordinaria.
- **Artículo 180 CST**: Si es dominical o festivo con horas extras, recargo del 100%.
- **Validación Requerida**: Identificación de días dominicales y festivos, cálculo de recargos.

### 1.2 Registro de Jornada

#### Obligación de Registro
- **Decreto 1072 de 2015, Artículo 2.2.4.6.12**: Las empresas deben llevar registro diario de la jornada de trabajo.
- **Resolución 3144 de 2021**: Establece formato y conservación de registros.
- **Validación Requerida**: Sistema debe generar registros diarios auditables.

#### Conservación de Registros
- **Artículo 2.2.4.6.12 del Decreto 1072**: Conservación mínima de 5 años.
- **Validación Requerida**: Sistema debe permitir almacenamiento a largo plazo y recuperación.

#### Soporte Probatorio
- **Artículo 2.2.4.6.12 del Decreto 1072**: Los registros deben servir como prueba ante inspección laboral.
- **Validación Requerida**: Trazabilidad completa, firma digital, no alterabilidad.

### 1.3 Obligaciones Empresariales

#### Liquidación de Prestaciones
- **Artículo 233 CST**: Cesantías
- **Artículo 236 CST**: Intereses sobre cesantías
- **Artículo 250 CST**: Prima de servicios
- **Artículo 188 CST**: Vacaciones
- **Validación Requerida**: El sistema debe proporcionar información precisa para liquidación.

#### Soporte para UGPP
- **Unidad de Gestión Pensional y Parafiscales**: Requiere información detallada de horas trabajadas.
- **Validación Requerida**: Reportes exportables compatibles con formatos UGPP.

### 1.4 Checklist Legal Obligatorio

#### ✅ Registro de Jornada
- [ ] Registro diario de horas trabajadas
- [ ] Identificación de tipo de hora (ordinaria, extra, nocturna, dominical, festiva)
- [ ] Fecha y hora de registro
- [ ] Identificación del empleado
- [ ] Conservación mínima de 5 años

#### ✅ Validaciones Automáticas
- [ ] Jornada máxima diaria (8 horas ordinarias)
- [ ] Jornada máxima semanal (44h/42h según Ley 2101)
- [ ] Límite de horas extras diarias (2 horas)
- [ ] Límite de horas extras semanales (12 horas)
- [ ] Identificación automática de trabajo nocturno (19:00 - 06:00 según Ley 2466)
- [ ] Identificación automática de días dominicales y festivos (Recargo 80%/90%)

#### ✅ Cálculo de Recargos
- [ ] Recargo nocturno (35%)
- [ ] Recargo dominical/festivo (75%)
- [ ] Hora extra diurna (25%)
- [ ] Hora extra nocturna (75%)
- [ ] Hora extra dominical/festiva (100%)

#### ✅ Trazabilidad y Auditoría
- [ ] Registro de aprobaciones con fecha, hora, usuario, IP
- [ ] Hash digital de reportes aprobados
- [ ] No alterabilidad de reportes aprobados
- [ ] Historial completo de cambios
- [ ] Log de accesos y operaciones

#### ✅ Soporte Documental
- [ ] Exportación de reportes para inspección laboral
- [ ] Exportación de reportes para UGPP
- [ ] Exportación de reportes para auditoría contable
- [ ] Formato compatible con sistemas de nómina

---

## 2. NORMATIVA CONTABLE (NIIF)

### 2.1 Imputación de Costos Laborales

#### Clasificación de Costos
- **NIIF 15**: Costos directos e indirectos deben identificarse claramente.
- **Validación Requerida**: Sistema debe permitir clasificación por centro de costo y proyecto.

#### Imputación por Centro de Costo
- **NIIF 2**: Los costos laborales deben imputarse correctamente.
- **Validación Requerida**: Consolidación automática por centro de costo.

#### Imputación por Proyecto
- **NIIF 15**: Costos relacionados con contratos deben identificarse.
- **Validación Requerida**: Consolidación automática por proyecto.

### 2.2 Soporte Documental para Auditoría

#### Requisitos de Documentación
- **NIIF**: Evidencia suficiente y apropiada para auditoría.
- **Validación Requerida**: Reportes detallados con trazabilidad completa.

#### Conservación de Documentos
- **Ley 1314 de 2009**: Conservación según normativa contable.
- **Validación Requerida**: Almacenamiento seguro y recuperable.

---

## 3. PROTECCIÓN DE DATOS (LEY 1581 DE 2012)

### 3.1 Principios de Protección de Datos

#### Principio de Finalidad
- **Artículo 4, Ley 1581**: Los datos personales solo pueden ser tratados para fines legítimos.
- **Validación Requerida**: El sistema solo procesa datos necesarios para reporte de tiempo.

#### Principio de Veracidad
- **Artículo 4, Ley 1581**: Los datos deben ser veraces, completos y actualizados.
- **Validación Requerida**: Validación de datos de entrada y actualización periódica.

#### Principio de Seguridad
- **Artículo 4, Ley 1581**: Medidas técnicas y organizativas para proteger datos.
- **Validación Requerida**: Encriptación, control de acceso, auditoría.

### 3.2 Derechos de los Titulares

#### Derecho de Acceso
- **Artículo 8, Ley 1581**: Los titulares pueden conocer sus datos.
- **Validación Requerida**: Empleados pueden consultar sus reportes.

#### Derecho de Rectificación
- **Artículo 9, Ley 1581**: Los titulares pueden corregir datos inexactos.
- **Validación Requerida**: Empleados pueden corregir reportes en borrador.

#### Derecho de Supresión
- **Artículo 10, Ley 1581**: Los titulares pueden solicitar supresión (con limitaciones legales).
- **Validación Requerida**: Proceso de eliminación controlado (considerando retención legal).

### 3.3 Medidas de Seguridad

#### Encriptación
- **Decreto 1377 de 2013**: Datos sensibles deben estar encriptados.
- **Validación Requerida**: Encriptación en tránsito (TLS) y en reposo.

#### Control de Acceso
- **Decreto 1377 de 2013**: Acceso solo a personal autorizado.
- **Validación Requerida**: RBAC estricto, autenticación fuerte.

#### Auditoría
- **Decreto 1377 de 2013**: Registro de accesos y modificaciones.
- **Validación Requerida**: Log completo de operaciones.

### 3.4 Retención de Información

#### Tiempo de Retención
- **Artículo 11, Ley 1581**: Retención según finalidad y obligaciones legales.
- **Validación Requerida**: Retención mínima de 5 años (laboral) + tiempo contable.

#### Eliminación Segura
- **Decreto 1377 de 2013**: Eliminación segura cuando corresponda.
- **Validación Requerida**: Proceso controlado de eliminación.

---

## 4. NORMATIVA VIGENTE 2026

### 4.1 Actualizaciones Recientes

#### Reforma Laboral 2025-2026
- Nuevas disposiciones sobre trabajo remoto/híbrido
- Actualización de topes de horas extras
- Nuevos requisitos de registro digital

#### Actualización de Protección de Datos
- Reglamentación adicional sobre datos biométricos
- Nuevos requisitos de consentimiento
- Sanciones actualizadas

### 4.2 Recomendaciones de Cumplimiento

#### Implementación Técnica
1. Validaciones automáticas de límites legales
2. Cálculo automático de recargos según normativa
3. Trazabilidad completa e inalterable
4. Exportación para cumplimiento regulatorio

#### Implementación Organizacional
1. Políticas de uso del sistema
2. Capacitación a usuarios
3. Procedimientos de auditoría interna
4. Respuesta a inspecciones laborales

---

## 5. MATRIZ DE CUMPLIMIENTO

| Requisito Legal | Artículo/Decreto | Implementación en Sistema | Prioridad |
|----------------|------------------|---------------------------|-----------|
| Registro diario de jornada | Decreto 1072, Art. 2.2.4.6.12 | RF-003, RF-020 | Crítica |
| Jornada máxima 8h/44h-42h | CST Art. 159 + Ley 2101 | RF-010 | Crítica |
| Límite horas extras | CST Art. 159-160 | RF-010 | Crítica |
| Recargo nocturno (19:00) 35% | Ley 2466 | RF-011 | Crítica |
| Recargo dominical (80%/90%) | Ley 2466 | RF-011 | Crítica |
| Conservación 5 años | Decreto 1072 | RF-020 | Crítica |
| Trazabilidad completa | Decreto 1072 | RF-020, RF-021 | Crítica |
| Protección de datos | Ley 1581 | RF-002, RF-020 | Crítica |
| Encriptación | Decreto 1377 | RNF-002 | Crítica |
| Control de acceso | Decreto 1377 | RF-002 | Crítica |

---

## 6. PROCEDIMIENTOS DE CUMPLIMIENTO

### 6.1 Ante Inspección Laboral
1. Generar reporte consolidado del período solicitado
2. Incluir trazabilidad completa (aprobaciones, cambios)
3. Exportar en formato oficial
4. Proporcionar acceso de solo lectura a inspector

### 6.2 Ante Auditoría Contable
1. Generar reportes por centro de costo y proyecto
2. Incluir soporte documental completo
3. Exportar en formato compatible con NIIF
4. Proporcionar evidencia de aprobaciones

### 6.3 Ante Solicitud de Datos Personales
1. Identificar datos del titular
2. Verificar identidad del solicitante
3. Proporcionar acceso o exportación según derecho ejercido
4. Registrar la solicitud en log de auditoría

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Actualización**: Normativa vigente Colombia 2026  
**Estado**: Aprobado
