# SISTEMA DE REPORTE DE TIEMPOS - ELICO (2026)

Este repositorio contiene el sistema integral de reporte y aprobación de tiempos de la empresa ELICO, actualizado para el cumplimiento de la **Ley 2101 de 2021** y **Ley 2466 de 2025**.

---

## 🚀 INICIO RÁPIDO (Un solo comando)

Para iniciar tanto el Backend como el Frontend simultáneamente:

```bash
./start-all.sh
```

**Accesos:**
- **Interfaz Gráfica (Frontend)**: [http://localhost:5173](http://localhost:5173)
- **API (Backend)**: [http://localhost:3000](http://localhost:3000)

---

## 📚 DOCUMENTACIÓN PRINCIPAL (2026)

Hemos consolidado la documentación para evitar confusiones. Estos son los documentos oficiales:

1.  **[Manual Operativo 2026](backend/MANUAL_OPERATIVO_2026.md)**: Guía de usuario por rol (Empleado, Director, Contabilidad) y explicación de la norma legal.
2.  **[Manual Técnico de Desarrollo](MANUAL_TECNICO_DESARROLLO.md)**: Explicación para desarrolladores sobre arquitectura, stack tecnológico, modelo de datos y mejores prácticas.
3.  **[Guía de Pruebas E2E](backend/GUIA_PRUEBAS_E2E.md)**: Paso a paso para validar el flujo completo del sistema desde la interfaz.

---

## 🛠️ COMPONENTES DEL SISTEMA

- **[backend/](backend/)**: API REST construida con Node.js, Express, TypeScript y Prisma.
- **[frontend/](frontend/)**: Aplicación Web SPA construida con React, TypeScript y Material UI.
- **[database/](database/)**: Scripts SQL y esquemas de la base de datos PostgreSQL.
- **[docs/](docs/)**: Repositorio de requerimientos y diseños históricos.

---

## ⚖️ CUMPLIMIENTO LEGAL

El sistema valida automáticamente:
- Jornada máxima semanal (44h -> 42h).
- Jornada nocturna desde las 19:00 (7 PM).
- Recargos dominicales y festivos (80% / 90% / 100% progresivo).
- Recargos acumulativos y proporcionales.

---

**Versión**: 2.0.0 (Legal Compliance 2026)  
**Última actualización**: 15 de Febrero de 2026
