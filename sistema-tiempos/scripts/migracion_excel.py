#!/usr/bin/env python3
"""
Script de Migración desde Excel al Sistema Digital de Reporte de Tiempo

Este script lee archivos Excel y migra los datos al sistema digital.
"""

import pandas as pd
import sys
import os
from datetime import datetime
from pathlib import Path
import json
from typing import Dict, List, Optional

# Configuración
EXCEL_DIR = Path(__file__).parent.parent.parent
OUTPUT_DIR = Path(__file__).parent.parent / "migration_output"
OUTPUT_DIR.mkdir(exist_ok=True)

# Mapeo de tipos de hora
HOUR_TYPE_MAPPING = {
    'ordinaria': 'ORDINARIA',
    'extra diurna': 'EXTRA_DIURNA',
    'extra nocturna': 'EXTRA_NOCTURNA',
    'dominical': 'DOMINICAL',
    'festiva': 'FESTIVA',
    'extra dominical': 'EXTRA_DOMINICAL_FESTIVA',
    'extra festiva': 'EXTRA_DOMINICAL_FESTIVA',
}


def read_excel_file(file_path: Path) -> pd.DataFrame:
    """
    Lee un archivo Excel y retorna un DataFrame.
    Soporta .xlsx y .xls
    """
    try:
        if file_path.suffix == '.xlsx':
            return pd.read_excel(file_path, engine='openpyxl')
        elif file_path.suffix == '.xls':
            return pd.read_excel(file_path, engine='xlrd')
        else:
            raise ValueError(f"Formato de archivo no soportado: {file_path.suffix}")
    except Exception as e:
        print(f"Error leyendo archivo {file_path}: {e}")
        return None


def normalize_employee_id(employee_id: str) -> Optional[str]:
    """
    Normaliza el código de empleado.
    """
    if pd.isna(employee_id):
        return None
    return str(employee_id).strip().upper()


def normalize_date(date_value) -> Optional[datetime]:
    """
    Normaliza una fecha desde Excel.
    """
    if pd.isna(date_value):
        return None
    
    if isinstance(date_value, datetime):
        return date_value
    
    if isinstance(date_value, str):
        try:
            return datetime.strptime(date_value, '%Y-%m-%d')
        except:
            try:
                return datetime.strptime(date_value, '%d/%m/%Y')
            except:
                return None
    
    return None


def normalize_hours(hours_value) -> Optional[float]:
    """
    Normaliza las horas trabajadas.
    """
    if pd.isna(hours_value):
        return None
    
    try:
        hours = float(hours_value)
        if hours < 0:
            return None
        return round(hours, 2)
    except:
        return None


def map_hour_type(hour_type_str: str) -> str:
    """
    Mapea el tipo de hora desde Excel al enum del sistema.
    """
    if pd.isna(hour_type_str):
        return 'ORDINARIA'
    
    hour_type_lower = str(hour_type_str).strip().lower()
    
    for key, value in HOUR_TYPE_MAPPING.items():
        if key in hour_type_lower:
            return value
    
    return 'ORDINARIA'  # Default


def analyze_excel_structure(file_path: Path) -> Dict:
    """
    Analiza la estructura de un archivo Excel y retorna información.
    """
    print(f"\n📊 Analizando estructura de: {file_path.name}")
    
    df = read_excel_file(file_path)
    if df is None:
        return None
    
    analysis = {
        'file_name': file_path.name,
        'total_rows': len(df),
        'columns': list(df.columns),
        'sample_data': df.head(5).to_dict('records'),
        'data_types': df.dtypes.to_dict(),
        'null_counts': df.isnull().sum().to_dict()
    }
    
    print(f"  ✓ Filas: {analysis['total_rows']}")
    print(f"  ✓ Columnas: {len(analysis['columns'])}")
    print(f"  ✓ Columnas: {', '.join(analysis['columns'][:5])}...")
    
    return analysis


def extract_time_reports(df: pd.DataFrame, file_name: str) -> List[Dict]:
    """
    Extrae reportes de tiempo desde un DataFrame.
    """
    reports = []
    
    # Intentar identificar columnas (ajustar según estructura real)
    # Esto es un ejemplo genérico, debe adaptarse a la estructura real
    
    employee_col = None
    date_col = None
    project_col = None
    hours_col = None
    hour_type_col = None
    
    # Buscar columnas por nombre (case insensitive)
    for col in df.columns:
        col_lower = str(col).lower()
        if 'empleado' in col_lower or 'employee' in col_lower or 'codigo' in col_lower:
            employee_col = col
        elif 'fecha' in col_lower or 'date' in col_lower:
            date_col = col
        elif 'proyecto' in col_lower or 'project' in col_lower:
            project_col = col
        elif 'hora' in col_lower or 'hour' in col_lower:
            if 'tipo' in col_lower or 'type' in col_lower:
                hour_type_col = col
            else:
                hours_col = col
    
    if not all([employee_col, date_col, hours_col]):
        print(f"⚠️  No se pudieron identificar todas las columnas necesarias")
        print(f"   Columnas encontradas: {list(df.columns)}")
        return []
    
    # Agrupar por empleado y fecha
    grouped = df.groupby([employee_col, date_col])
    
    for (employee_id, report_date), group in grouped:
        employee_id_norm = normalize_employee_id(employee_id)
        date_norm = normalize_date(report_date)
        
        if not employee_id_norm or not date_norm:
            continue
        
        # Crear reporte base
        report = {
            'employee_id': employee_id_norm,
            'report_date': date_norm.strftime('%Y-%m-%d'),
            'status': 'CERRADO',  # Históricos se marcan como cerrados
            'details': []
        }
        
        # Extraer detalles
        for _, row in group.iterrows():
            hours = normalize_hours(row[hours_col])
            if not hours or hours == 0:
                continue
            
            hour_type = map_hour_type(
                row[hour_type_col] if hour_type_col else 'ordinaria'
            )
            
            project_code = str(row[project_col]).strip() if project_col else None
            
            detail = {
                'project_code': project_code,
                'hour_type': hour_type,
                'hours': hours,
                'start_time': None,
                'end_time': None
            }
            
            report['details'].append(detail)
        
        if report['details']:
            report['total_hours'] = sum(d['hours'] for d in report['details'])
            reports.append(report)
    
    return reports


def generate_migration_report(analyses: List[Dict], reports: List[Dict]) -> Dict:
    """
    Genera un reporte de migración.
    """
    report = {
        'migration_date': datetime.now().isoformat(),
        'files_analyzed': len(analyses),
        'total_reports_extracted': len(reports),
        'files': [],
        'summary': {
            'total_employees': len(set(r['employee_id'] for r in reports)),
            'date_range': {
                'start': min(r['report_date'] for r in reports) if reports else None,
                'end': max(r['report_date'] for r in reports) if reports else None
            },
            'total_hours': sum(r['total_hours'] for r in reports)
        }
    }
    
    for analysis in analyses:
        if analysis:
            report['files'].append({
                'file_name': analysis['file_name'],
                'total_rows': analysis['total_rows'],
                'columns': analysis['columns']
            })
    
    return report


def main():
    """
    Función principal del script de migración.
    """
    print("=" * 60)
    print("🚀 Script de Migración desde Excel")
    print("=" * 60)
    
    # Buscar archivos Excel
    excel_files = list(EXCEL_DIR.glob("*.xlsx")) + list(EXCEL_DIR.glob("*.xls"))
    
    if not excel_files:
        print(f"❌ No se encontraron archivos Excel en: {EXCEL_DIR}")
        return
    
    print(f"\n📁 Archivos encontrados: {len(excel_files)}")
    for f in excel_files:
        print(f"   - {f.name}")
    
    # Analizar estructura
    analyses = []
    for excel_file in excel_files:
        analysis = analyze_excel_structure(excel_file)
        if analysis:
            analyses.append(analysis)
    
    # Guardar análisis
    analysis_file = OUTPUT_DIR / "excel_analysis.json"
    with open(analysis_file, 'w', encoding='utf-8') as f:
        json.dump(analyses, f, indent=2, default=str, ensure_ascii=False)
    print(f"\n💾 Análisis guardado en: {analysis_file}")
    
    # Extraer reportes (ejemplo - debe adaptarse a estructura real)
    all_reports = []
    for excel_file in excel_files:
        df = read_excel_file(excel_file)
        if df is not None:
            reports = extract_time_reports(df, excel_file.name)
            all_reports.extend(reports)
            print(f"  ✓ {len(reports)} reportes extraídos de {excel_file.name}")
    
    # Guardar reportes extraídos
    if all_reports:
        reports_file = OUTPUT_DIR / "extracted_reports.json"
        with open(reports_file, 'w', encoding='utf-8') as f:
            json.dump(all_reports, f, indent=2, default=str, ensure_ascii=False)
        print(f"💾 Reportes extraídos guardados en: {reports_file}")
    
    # Generar reporte de migración
    migration_report = generate_migration_report(analyses, all_reports)
    report_file = OUTPUT_DIR / "migration_report.json"
    with open(report_file, 'w', encoding='utf-8') as f:
        json.dump(migration_report, f, indent=2, default=str, ensure_ascii=False)
    
    print("\n" + "=" * 60)
    print("📊 RESUMEN DE MIGRACIÓN")
    print("=" * 60)
    print(f"Archivos analizados: {migration_report['files_analyzed']}")
    print(f"Reportes extraídos: {migration_report['total_reports_extracted']}")
    print(f"Empleados únicos: {migration_report['summary']['total_employees']}")
    print(f"Total horas: {migration_report['summary']['total_hours']:.2f}")
    print(f"\n✅ Reporte completo guardado en: {report_file}")
    print("\n⚠️  NOTA: Este script es un ejemplo base.")
    print("   Debe adaptarse a la estructura real de los archivos Excel.")
    print("   Revise los archivos de análisis para mapear correctamente los campos.")


if __name__ == "__main__":
    main()
