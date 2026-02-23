# Guía de Roles y Lógica del Sistema — Elico_Tiempos

Este documento explica cómo interactúan los diferentes perfiles en el sistema, cómo se determina quién aprueba a quién y cómo fluyen los datos hacia la consolidación.

## 1. El Rol del Administrador (ADMIN)
El Administrador es responsable de la configuración maestra del sistema:
- **Gestión de Personal**: Crea y administra los perfiles de Empleados (Profesionales), Directores y Contadores desde el módulo **Administración**.
- **Definición de Jerarquías**: Asigna dinámicamente qué Director aprueba a qué Profesional mediante la interfaz visual de **Personal**.
- **Configuración de Estructura**: Gestiona los **Centros de Costo** (ej. OID26) y los **Proyectos** (ej. OID26001).
- **Parámetros Laborales**: Configura los porcentajes de recargos y límites legales (ej. 46 horas semanales para 2026).

## 2. Flujo de Aprobación (Director)
**¿Cómo sabe el sistema qué Director aprueba?**
- El sistema utiliza una relación "Padre-Hijo" en la base de datos.
- Cuando el **Profesional** envía un reporte, el estado cambia a `ENVIADO`.
- El **Director**, al entrar a su bandeja de "Pendientes de Aprobación", solo verá los reportes de los empleados que tiene asignados en su jerarquía.

## 3. Consolidación (Contabilidad)
**¿Cómo llega la información a Nómina?**
- Solo los reportes en estado `APROBADO` son tenidos en cuenta para la consolidación.
- El rol de **Contabilidad** puede generar resúmenes por:
  - **Centro de Costo**: Para ver cuánto presupuesto se está consumiendo por área.
  - **Proyecto**: Para control de rentabilidad de proyectos específicos.
  - **Empleado**: Para generar el soporte de pago de horas extra y recargos.

## 4. Inicialización de Datos
Para empezar, el sistema requiere ciertos datos base que se cargan mediante el script `./RESET_DATABASE.sh`:
1. **Roles**: (PROFESIONAL, DIRECTOR, CONTABILIDAD, ADMINISTRADOR).
2. **Parámetros 2026**: Valores de recargos nocturnos, extras y dominicales actualizados.
3. **Festivos 2026**: Calendario oficial de Colombia para el año 2026.
4. **Estructura Inicial**: Centros de costo (ej. Tecnología, Operaciones) y Proyectos de prueba.

---

### Ejemplo de Prueba E2E Recomendado (Ver GUIA_PRUEBAS_E2E.md):
1. **Loguearse como Admin**: Ir a Administración -> Personal y asignar un Director a un Profesional.
2. **Loguearse como Profesional**: Reportar 8 horas en un proyecto de formato `OID26XXX`.
3. **Enviar a Aprobación**: El reporte desaparece de "Mis Reportes" y va a "Pendientes".
4. **Loguearse como Director**: Ver el reporte en su bandeja y **Aprobarlo**.
5. **Loguearse como Contabilidad**: Ir a "Consolidación" y verificar que las horas ya aparecen en el reporte mensual.
