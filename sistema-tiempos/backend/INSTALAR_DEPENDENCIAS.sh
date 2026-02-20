#!/bin/bash

echo "🔧 Instalando dependencias del backend..."
echo ""

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encontró package.json"
    echo "   Asegúrate de estar en el directorio backend/"
    exit 1
fi

# Instalar dependencias
echo "📦 Instalando dependencias con npm..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Error al instalar dependencias"
    exit 1
fi

echo ""
echo "✅ Dependencias instaladas"
echo ""

# Generar Prisma Client
echo "🔨 Generando Prisma Client..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "⚠️  Advertencia: No se pudo generar Prisma Client"
    echo "   Esto puede ser normal si la base de datos no está configurada aún"
fi

echo ""
echo "✅ Proceso completado"
echo ""
echo "📝 Próximos pasos:"
echo "   1. Configurar .env (copiar de .env.example)"
echo "   2. Configurar DATABASE_URL"
echo "   3. Ejecutar: npm run dev"
