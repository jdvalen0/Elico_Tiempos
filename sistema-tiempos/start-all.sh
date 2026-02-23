#!/bin/bash

# Script para iniciar el sistema completo Elico_Tiempos (Desarrollo)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "🚀 Iniciando Elico_Tiempos..."

# Verificar/instalar dependencias (máquina nueva)
if [ ! -d "backend/node_modules" ] || [ ! -d "frontend/node_modules" ]; then
    echo "⚠️  Faltan dependencias (máquina nueva). Ejecutando: ./setup-env.sh"
    ./setup-env.sh
fi

# Función para detener procesos al salir
cleanup() {
    echo ""
    echo "🛑 Deteniendo servicios..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup SIGINT

# Limpiar procesos previos en los puertos (prevención de EADDRINUSE)
echo "🔍 Limpiando procesos en puertos 3000 y 5173..."
fuser -k 3000/tcp 2>/dev/null
fuser -k 5173/tcp 2>/dev/null
sleep 1
echo "📦 Iniciando Backend..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# 2. Iniciar Frontend
echo "🖥️  Iniciando Frontend..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Sistema corriendo:"
echo "   - Backend: http://localhost:3000"
echo "   - Frontend: http://localhost:5173"
echo ""
echo "Presiona Ctrl+C para detener."

# Mantener el script vivo
wait
