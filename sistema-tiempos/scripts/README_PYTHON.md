# 🐍 Configuración del Entorno Python

Este proyecto incluye un script de migración Python (`migracion_excel.py`) que requiere un entorno virtual para ejecutarse.

## ⚡ Configuración Rápida

### Opción 1: Script Automático (Recomendado)

```bash
cd sistema-tiempos
chmod +x scripts/setup_python_env.sh
./scripts/setup_python_env.sh
```

### Opción 2: Manual

```bash
# Crear entorno virtual
cd sistema-tiempos/scripts
python3 -m venv .venv

# Activar entorno virtual
source .venv/bin/activate  # Linux/Mac
# o
.venv\Scripts\activate  # Windows

# Instalar dependencias
pip install -r requirements.txt
```

## 📋 Requisitos

- Python 3.8 o superior
- pip (incluido con Python)

## 🚀 Uso

### Activar el entorno virtual

```bash
# Desde el directorio raíz del proyecto
source scripts/.venv/bin/activate  # Linux/Mac
# o
scripts\.venv\Scripts\activate  # Windows
```

### Ejecutar el script de migración

```bash
# Con el entorno virtual activado
python scripts/migracion_excel.py
```

### Desactivar el entorno virtual

```bash
deactivate
```

## 📦 Dependencias

Las dependencias se instalan automáticamente desde `requirements.txt`:

- `pandas>=2.0.0` - Manipulación de datos
- `openpyxl>=3.1.0` - Lectura de archivos Excel (.xlsx)
- `xlrd>=2.0.1` - Lectura de archivos Excel antiguos (.xls)
- `psycopg2-binary>=2.9.0` - Conexión a PostgreSQL
- `python-dotenv>=1.0.0` - Manejo de variables de entorno

## ⚠️ Nota Importante

El entorno virtual (`.venv`) está en `.gitignore` y **NO debe versionarse**. Cada desarrollador debe crear su propio entorno virtual localmente.

## 🔍 Verificar Instalación

```bash
# Con el entorno virtual activado
python --version
pip list
```

Deberías ver Python 3.x y las dependencias instaladas.

## 🐛 Solución de Problemas

### Error: "python3: command not found"

- Instala Python 3 desde [python.org](https://www.python.org/downloads/)
- En Linux: `sudo apt-get install python3 python3-pip` (Ubuntu/Debian)

### Error: "No module named 'pandas'"

- Asegúrate de que el entorno virtual está activado
- Ejecuta: `pip install -r scripts/requirements.txt`

### Error: "venv: command not found"

- En algunos sistemas, el módulo venv no está incluido
- Instala: `sudo apt-get install python3-venv` (Linux)
- O usa: `python3 -m virtualenv .venv`

---

**Nota**: El entorno virtual Python es **opcional** y solo necesario si vas a ejecutar el script de migración desde Excel. El proyecto principal (backend y frontend) usa Node.js/TypeScript.
