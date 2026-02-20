import axios from 'axios';
import type {
  User,
  TimeReport,
  CreateTimeReportDto,
  Project,
  CenterCost,
  ConsolidationResult
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para agregar token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores y refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(
            `${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/auth/refresh`,
            { refreshToken }
          );
          const { accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API Services
export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post<{
      token: string;
      refreshToken: string;
      user: User;
    }>('/auth/login', { email, password });
    return response.data;
  },

  logout: async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },

  refresh: async (refreshToken: string) => {
    const response = await api.post<{ accessToken: string }>('/auth/refresh', {
      refreshToken
    });
    return response.data;
  }
};

export const timeReportsApi = {
  getAll: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
    userId?: string;
  }) => {
    const response = await api.get<TimeReport[]>('/time-reports', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<TimeReport>(`/time-reports/${id}`);
    return response.data;
  },

  create: async (data: CreateTimeReportDto) => {
    const response = await api.post<TimeReport>('/time-reports', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateTimeReportDto>) => {
    const response = await api.put<TimeReport>(`/time-reports/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/time-reports/${id}`);
  },

  sendForApproval: async (id: string) => {
    const response = await api.post<TimeReport>(`/time-reports/${id}/send`);
    return response.data;
  }
};

export const approvalsApi = {
  getPending: async () => {
    const response = await api.get<TimeReport[]>('/approvals/pending');
    return response.data;
  },

  approve: async (id: string) => {
    const response = await api.post<TimeReport>(`/approvals/${id}/approve`);
    return response.data;
  },

  reject: async (id: string, reason: string) => {
    const response = await api.post<TimeReport>(`/approvals/${id}/reject`, {
      reason
    });
    return response.data;
  },

  returnForCorrection: async (id: string, comments: string) => {
    const response = await api.post<TimeReport>(
      `/approvals/${id}/return`,
      { comments }
    );
    return response.data;
  }
};

export const consolidationApi = {
  byCenterCost: async (startDate: string, endDate: string) => {
    const response = await api.get<ConsolidationResult[]>(
      '/consolidation/center-cost',
      { params: { startDate, endDate } }
    );
    return response.data;
  },

  byProject: async (startDate: string, endDate: string) => {
    const response = await api.get<ConsolidationResult[]>(
      '/consolidation/project',
      { params: { startDate, endDate } }
    );
    return response.data;
  },

  byEmployee: async (startDate: string, endDate: string) => {
    const response = await api.get<any[]>('/consolidation/employee', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  generatePayrollFile: async (
    startDate: string,
    endDate: string,
    format: 'csv' | 'json' = 'csv'
  ) => {
    const response = await api.get('/consolidation/payroll-file', {
      params: { startDate, endDate, format },
      responseType: format === 'csv' ? 'blob' : 'json'
    });
    return response.data;
  },

  generateAccountingReport: async (startDate: string, endDate: string) => {
    const response = await api.get('/consolidation/accounting-report', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  generateMonthlyReport: async (year: number, month: number) => {
    const response = await api.get('/consolidation/monthly-report', {
      params: { year, month }
    });
    return response.data;
  }
};

export const projectsApi = {
  getAll: async () => {
    const response = await api.get<Project[]>('/admin/projects');
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post<Project>('/admin/projects', data);
    return response.data;
  }
};

export const centersCostApi = {
  getAll: async () => {
    const response = await api.get<CenterCost[]>('/admin/centers-cost');
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post<CenterCost>('/admin/centers-cost', data);
    return response.data;
  }
};

export const usersApi = {
  getUsers: async () => {
    const response = await api.get<any[]>('/admin/users');
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post<any>('/admin/users', data);
    return response.data;
  },
  updateHierarchy: async (employeeId: string, directorId: string | null) => {
    const response = await api.post('/admin/hierarchy', { employeeId, directorId });
    return response.data;
  }
};

export default api;
