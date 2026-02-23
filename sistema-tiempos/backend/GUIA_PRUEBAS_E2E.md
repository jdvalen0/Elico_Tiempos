# Guía de Pruebas de Extremo a Extremo (E2E) - Elico Tiempos 2026

Esta guía describe el flujo completo para validar el sistema, incluyendo la nueva funcionalidad de **Jerarquías Administrativas**.

## Caso de Prueba Principal: Asociación Empleado -> Director

### Objetivo
Validar que un Administrador puede asociar un empleado a un director, y que este director puede ver y aprobar los reportes de dicho empleado.

### Paso 1: Creación de Personal y Jerarquía (Rol ADMINISTRADOR)
1.  Inicie sesión como `admin@sistema-tiempos.com` (Contraseña: `elico123`).
2.  Diríjase al menú **Administración**.
3.  Haga clic en la pestaña **Personal**.
4.  Para crear un nuevo usuario:
    *   Haga clic en **Nuevo Usuario**.
    *   Complete los datos (Email, Contraseña, Nombre, Roles).
    *   Asegúrese de asignar al menos el rol `PROFESIONAL`.
5.  Para asignar un director:
    *   Busque al usuario profesional en la tabla.
    *   Haga clic en **Asignar Director**.
    *   Seleccione al director responsable y pulse **Actualizar Jerarquía**.
    *   *Resultado esperado:* El usuario es creado y su director asignado aparece en la tabla.

### Paso 2: Creación de Reporte (Rol PROFESIONAL)
1.  Inicie sesión como `profesional@sistema-tiempos.com` (Contraseña: `elico123`).
2.  En el **Dashboard**, haga clic en **Nuevo Reporte**.
3.  Seleccione un proyecto (ej: `OID26001 - Digitalización Fase 1`).
4.  Ingrese horas ordinarias y extras (ej: 8h Ordinarias, 2h Extras Noctuas).
5.  Haga clic en **Guardar como Borrador** y luego en **Enviar para Aprobación**.
    *   *Resultado esperado:* El estado del reporte cambia a `ENVIADO`.

### Paso 3: Aprobación de Reporte (Rol DIRECTOR)
1.  Inicie sesión como `director@sistema-tiempos.com` (Contraseña: `elico123`).
2.  En el **Dashboard**, observará la tarjeta de **Aprobaciones Pendientes** con el contador actualizado.
3.  Vaya al menú **Aprobaciones**.
4.  Verifique que el reporte del profesional asociado aparece en la lista.
5.  Haga clic en el botón de **Check (Aprobar)**.
    *   *Resultado esperado:* El reporte desaparece de la lista de pendientes y su estado cambia a `APROBADO`.

### Paso 4: Consolidación (Rol CONTABILIDAD o ADMIN)
1.  Inicie sesión como `contabilidad@sistema-tiempos.com` o el Administrador.
2.  Vaya al menú **Consolidación**.
3.  Seleccione el rango de fechas actual.
4.  Verifique que las horas del profesional aparecen correctamente sumarizadas por proyecto y empleado.
    *   *Resultado esperado:* El reporte consolidado incluye los nuevos datos aprobados.

---

## Verificación de Rediseño UI 🎨
*   **Dashboard**: Las tarjetas deben ocupar el 50% del ancho (`md={6}`) y los íconos/fuentes deben ser significativamente grandes.
*   **Tabla de Administración**: Los códigos de proyecto deben seguir el formato `OID26XXX` y centros de costo `OID26`.

---
*Ultima actualización: 15 de Febrero 2026*
