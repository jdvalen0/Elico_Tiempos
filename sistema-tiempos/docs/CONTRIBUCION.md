# Guía de Contribución

Gracias por tu interés en contribuir al Sistema de Reporte de Tiempo.

---

## 🚀 Inicio Rápido

1. **Fork el proyecto**
2. **Clona tu fork**:
```bash
git clone https://github.com/tu-usuario/sistema-tiempos.git
cd sistema-tiempos
```

3. **Instala dependencias**:
```bash
cd backend
npm install
npx prisma generate

cd ../frontend
npm install
```

4. **Crea una rama**:
```bash
git checkout -b feature/mi-nueva-funcionalidad
```

---

## 📝 Estándares de Código

### TypeScript

- Usar TypeScript estricto
- Tipar todas las funciones y variables
- Evitar `any` cuando sea posible
- Usar interfaces para objetos complejos

### Nomenclatura

- **Variables y funciones**: camelCase
- **Clases**: PascalCase
- **Constantes**: UPPER_SNAKE_CASE
- **Archivos**: camelCase para archivos, PascalCase para componentes

### Estructura de Commits

```
tipo(alcance): descripción breve

Descripción detallada (opcional)

- Cambio 1
- Cambio 2
```

**Tipos**:
- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Documentación
- `style`: Formato (no afecta código)
- `refactor`: Refactorización
- `test`: Tests
- `chore`: Tareas de mantenimiento

**Ejemplo**:
```
feat(approvals): agregar notificación por email al aprobar

- Integrar servicio de notificaciones
- Agregar plantilla de email
- Actualizar controlador de aprobaciones
```

---

## 🧪 Testing

Antes de hacer commit:

```bash
# Backend
cd backend
npm run lint
npm test

# Frontend
cd frontend
npm run lint
npm test
```

---

## 📚 Documentación

- Actualizar documentación si agregas nuevas funcionalidades
- Agregar comentarios JSDoc a funciones públicas
- Actualizar CHANGELOG.md

---

## 🔍 Code Review

1. Todas las contribuciones requieren revisión
2. Responde a comentarios de revisión
3. Mantén los commits organizados y descriptivos

---

## ❓ Preguntas

Si tienes preguntas, abre un issue o contacta al equipo.

---

**Gracias por contribuir!** 🎉
