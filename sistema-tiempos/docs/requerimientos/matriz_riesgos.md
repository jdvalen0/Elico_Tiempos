# Matriz de Riesgos - Sistema de Reporte de Tiempo

---

## 1. RIESGOS TÉCNICOS

| ID | Riesgo | Probabilidad | Impacto | Severidad | Mitigación |
|----|--------|--------------|---------|-----------|------------|
| RT-001 | Fallo en base de datos | Media | Alto | Alta | Backup diario, replicación, monitoreo proactivo |
| RT-002 | Pérdida de datos | Baja | Crítico | Alta | Backup automático, replicación en tiempo real |
| RT-003 | Vulnerabilidades de seguridad | Media | Alto | Alta | Auditorías de seguridad, actualizaciones, pentesting |
| RT-004 | Rendimiento insuficiente | Media | Medio | Media | Optimización de consultas, índices, caché |
| RT-005 | Fallo en integración con nómina | Media | Alto | Alta | Validación de formato, pruebas exhaustivas, rollback |
| RT-006 | Errores en cálculo de recargos | Baja | Crítico | Alta | Validación doble, pruebas unitarias, revisión contable |
| RT-007 | Pérdida de trazabilidad | Baja | Crítico | Alta | Triggers de BD, hash digital, logs inalterables |

---

## 2. RIESGOS LEGALES Y DE CUMPLIMIENTO

| ID | Riesgo | Probabilidad | Impacto | Severidad | Mitigación |
|----|--------|--------------|---------|-----------|------------|
| RL-001 | Incumplimiento legislación laboral | Media | Crítico | Alta | Validaciones automáticas, revisión legal, actualización normativa |
| RL-002 | Incumplimiento Ley 1581 (Protección de Datos) | Baja | Crítico | Alta | Encriptación, control de acceso, políticas de privacidad |
| RL-003 | Inspección laboral sin soporte | Media | Alto | Alta | Registros completos, exportación para inspección |
| RL-004 | Auditoría contable sin evidencia | Baja | Alto | Media | Reportes detallados, trazabilidad completa |
| RL-005 | Cambio en normativa laboral | Media | Medio | Media | Sistema configurable, actualización de parámetros |

---

## 3. RIESGOS OPERACIONALES

| ID | Riesgo | Probabilidad | Impacto | Severidad | Mitigación |
|----|--------|--------------|---------|-----------|------------|
| RO-001 | Resistencia al cambio de usuarios | Alta | Medio | Media | Capacitación, comunicación, soporte |
| RO-002 | Error humano en aprobación | Media | Medio | Media | Validaciones automáticas, alertas, revisión |
| RO-003 | Sobrecarga de directores | Media | Medio | Media | Notificaciones eficientes, dashboard claro |
| RO-004 | Falta de disponibilidad del sistema | Baja | Alto | Alta | Alta disponibilidad, monitoreo, plan de contingencia |
| RO-005 | Pérdida de conectividad | Media | Medio | Media | Modo offline (futuro), sincronización automática |

---

## 4. RIESGOS DE PROYECTO

| ID | Riesgo | Probabilidad | Impacto | Severidad | Mitigación |
|----|--------|--------------|---------|-----------|------------|
| RP-001 | Retraso en desarrollo | Media | Medio | Media | Planificación realista, sprints, seguimiento |
| RP-002 | Cambios en requerimientos | Alta | Medio | Media | Metodología ágil, comunicación constante |
| RP-003 | Falta de recursos técnicos | Baja | Alto | Media | Planificación de recursos, capacitación |
| RP-004 | Problemas de integración | Media | Medio | Media | Pruebas tempranas, documentación, APIs claras |

---

## 5. PLAN DE CONTINGENCIA

### 5.1 Fallo Crítico del Sistema
1. Activar modo de respaldo (registro manual temporal)
2. Notificar a usuarios
3. Diagnosticar y resolver
4. Restaurar desde backup si es necesario
5. Sincronizar datos manuales

### 5.2 Incumplimiento Legal Detectado
1. Detener proceso afectado
2. Notificar a legal/compliance
3. Corregir inmediatamente
4. Auditar impacto
5. Documentar y prevenir

### 5.3 Pérdida de Datos
1. Detener operaciones
2. Evaluar alcance
3. Restaurar desde backup más reciente
4. Validar integridad
5. Notificar a afectados

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Revisión**: Trimestral
