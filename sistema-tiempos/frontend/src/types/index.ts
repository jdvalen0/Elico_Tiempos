/**
 * Tipos TypeScript para el frontend
 */

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  employeeId?: string;
  roles: string[];
}

export interface TimeReport {
  id: string;
  reportDate: string;
  status: 'BORRADOR' | 'ENVIADO' | 'APROBADO' | 'RECHAZADO' | 'CERRADO';
  totalHours: number;
  observations?: string;
  approvalHash?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    employeeId?: string;
  };
  details: TimeReportDetail[];
  createdAt: string;
  updatedAt: string;
}

export interface TimeReportDetail {
  id: string;
  projectId: string;
  centerCostId: string;
  hourType: HourType;
  hours: number;
  startTime?: string;
  endTime?: string;
  recargoPercentage: number;
  recargoAmount: number;
  project?: {
    id: string;
    code: string;
    name: string;
  };
  centerCost?: {
    id: string;
    code: string;
    name: string;
  };
}

export type HourType =
  | 'ORDINARIA'
  | 'NOCTURNA'
  | 'EXTRA_DIURNA'
  | 'EXTRA_NOCTURNA'
  | 'DOMINICAL'
  | 'FESTIVA'
  | 'NOCTURNA_DOMINICAL'
  | 'NOCTURNA_FESTIVA'
  | 'EXTRA_DIURNA_DOMINICAL_FESTIVA'
  | 'EXTRA_NOCTURNA_DOMINICAL_FESTIVA';

export type ReportStatus =
  | 'BORRADOR'
  | 'ENVIADO'
  | 'APROBADO'
  | 'RECHAZADO'
  | 'CERRADO';

export interface Project {
  id: string;
  code: string;
  name: string;
  description?: string;
  centerCostId: string;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
}

export interface CenterCost {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
}

export interface CreateTimeReportDto {
  reportDate: string;
  observations?: string;
  details: {
    projectId: string;
    centerCostId: string;
    hourType: HourType;
    hours: number;
    startTime?: string;
    endTime?: string;
  }[];
}

export interface ConsolidationResult {
  centerCostId?: string;
  centerCostCode?: string;
  centerCostName?: string;
  projectId?: string;
  projectCode?: string;
  projectName?: string;
  hourType: HourType;
  totalHours: number;
  totalRecargos: number;
  count: number;
}

export interface ApiError {
  error: {
    message: string;
    statusCode: number;
    stack?: string;
  };
}
