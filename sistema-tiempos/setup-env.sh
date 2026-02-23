#!/bin/bash
# Activación del entorno de trabajo (máquina nueva o clonado del repo).
# Ejecutar desde: sistema-tiempos/

set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "🔧 Activando entorno Elico_Tiempos..."
echo ""

# Node/npm
if ! command -v node &>/dev/null || ! command -v npm &>/dev/null; then
    echo "❌ Se requiere Node.js y npm. Instala desde https://nodejs.org/ (LTS recomendado)."
    exit 1
fi
echo "   Node: $(node -v)  npm: $(npm -v)"
echo ""

# Backend
echo "📦 Backend: instalando dependencias..."
cd backend
if [ ! -f "package.json" ]; then
    echo "❌ No se encontró backend/package.json"
    exit 1
fi
npm install
npx prisma generate
cd ..
echo "   ✅ Backend listo"
echo ""

# Frontend
echo "📦 Frontend: instalando dependencias..."
cd frontend
if [ ! -f "package.json" ]; then
    echo "❌ No se encontró frontend/package.json"
    exit 1
fi
npm install
cd ..
echo "   ✅ Frontend listo"
echo ""

# .env
if [ ! -f "backend/.env" ]; then
    echo "⚠️  backend/.env no existe. Cópialo desde backend/.env.example y configura DATABASE_URL y JWT_*."
    echo "   cp backend/.env.example backend/.env"
else
    echo "   ✅ backend/.env existe"
fi
echo ""

echo "✅ Entorno listo. Para arrancar: ./start-all.sh"
echo "   Backend: http://localhost:3000   Frontend: http://localhost:5173"
