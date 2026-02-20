#!/bin/bash

# Script para configurar el entorno virtual Python para scripts de migración

echo "🐍 Configurando entorno virtual Python..."
echo ""

# Verificar que Python 3 está instalado
if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 no está instalado"
    echo "   Por favor instala Python 3.8 o superior"
    exit 1
fi

# Verificar versión de Python
PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
echo "✅ Python ${PYTHON_VERSION} detectado"

# Crear entorno virtual en el directorio scripts
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$SCRIPT_DIR/.venv"

if [ -d "$VENV_DIR" ]; then
    echo "⚠️  El entorno virtual ya existe en $VENV_DIR"
    read -p "¿Deseas recrearlo? (s/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        echo "🗑️  Eliminando entorno virtual existente..."
        rm -rf "$VENV_DIR"
    else
        echo "✅ Usando entorno virtual existente"
        exit 0
    fi
fi

# Crear entorno virtual
echo "📦 Creando entorno virtual..."
python3 -m venv "$VENV_DIR"

if [ $? -ne 0 ]; then
    echo "❌ Error al crear el entorno virtual"
    exit 1
fi

# Activar entorno virtual
echo "🔄 Activando entorno virtual..."
source "$VENV_DIR/bin/activate"

# Actualizar pip
echo "⬆️  Actualizando pip..."
pip install --upgrade pip

# Instalar dependencias
echo "📥 Instalando dependencias Python..."
pip install -r "$SCRIPT_DIR/requirements.txt"

if [ $? -ne 0 ]; then
    echo "❌ Error al instalar dependencias"
    exit 1
fi

echo ""
echo "✅ Entorno virtual configurado correctamente"
echo ""
echo "📝 Para usar el entorno virtual:"
echo "   source scripts/.venv/bin/activate"
echo ""
echo "📝 Para ejecutar el script de migración:"
echo "   python scripts/migracion_excel.py"
echo ""
echo "📝 Para desactivar el entorno virtual:"
echo "   deactivate"
