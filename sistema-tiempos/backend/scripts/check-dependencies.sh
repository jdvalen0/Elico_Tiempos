#!/bin/bash

# Script para verificar dependencias del proyecto

echo "🔍 Verificando dependencias del proyecto..."
echo ""

# Verificar si node_modules existe
if [ ! -d "node_modules" ]; then
    echo "❌ node_modules no encontrado"
    echo "   Ejecuta: npm install"
    exit 1
fi

echo "✅ node_modules encontrado"

# Verificar dependencias críticas
DEPENDENCIES=(
    "@prisma/client"
    "date-fns"
    "express"
    "jsonwebtoken"
    "zod"
    "nodemailer"
)

MISSING=0

for dep in "${DEPENDENCIES[@]}"; do
    if [ -d "node_modules/$dep" ]; then
        echo "✅ $dep instalado"
    else
        echo "❌ $dep NO instalado"
        MISSING=1
    fi
done

echo ""

# Verificar Prisma Client generado
if [ -d "node_modules/.prisma/client" ] || [ -f "node_modules/@prisma/client/index.js" ]; then
    echo "✅ Prisma Client generado"
else
    echo "⚠️  Prisma Client no generado"
    echo "   Ejecuta: npx prisma generate"
    MISSING=1
fi

echo ""

if [ $MISSING -eq 0 ]; then
    echo "✅ Todas las dependencias están instaladas"
    exit 0
else
    echo "❌ Faltan algunas dependencias"
    echo ""
    echo "Para instalar todas las dependencias:"
    echo "  1. npm install"
    echo "  2. npx prisma generate"
    exit 1
fi
