import {
  calculateNightHours,
  isSundayDate,
  calculateRecargo,
  validateTimeReport
} from '../services/laborRules.service';
import prisma from '../utils/prismaClient';

// Mock Prisma
jest.mock('../utils/prismaClient', () => ({
  __esModule: true,
  default: {
    labor_parameters: {
      findMany: jest.fn()
    },
    holidays: {
      findFirst: jest.fn(),
      findMany: jest.fn()
    },
    time_reports: {
      findMany: jest.fn()
    }
  }
}));

describe('LaborRulesService', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mocks: findMany returns an array of parameters
    (prisma.labor_parameters.findMany as jest.Mock).mockResolvedValue([
      { parameter_key: 'NIGHT_SHIFT_START', parameter_value: 19 },
      { parameter_key: 'NIGHT_SHIFT_END', parameter_value: 6 },
      { parameter_key: 'RECARGO_NOCTURNO', parameter_value: 35 },
      { parameter_key: 'RECARGO_DOMINICAL', parameter_value: 80 },
      { parameter_key: 'RECARGO_FESTIVO', parameter_value: 80 },
      { parameter_key: 'MAX_DAILY_HOURS', parameter_value: 8 },
      { parameter_key: 'MAX_WEEKLY_HOURS', parameter_value: 44 },
      { parameter_key: 'RECARGO_NOCTURNO_DOMINICAL', parameter_value: 115 },
      { parameter_key: 'MAX_DAILY_OVERTIME', parameter_value: 2 },
      { parameter_key: 'MAX_WEEKLY_OVERTIME', parameter_value: 12 },
      { parameter_key: 'RECARGO_EXTRA_DIURNA', parameter_value: 25 },
      { parameter_key: 'RECARGO_EXTRA_NOCTURNA', parameter_value: 75 },
      { parameter_key: 'RECARGO_EXTRA_DIURNA_DOMINICAL_FESTIVA', parameter_value: 105 },
      { parameter_key: 'RECARGO_EXTRA_NOCTURNA_DOMINICAL_FESTIVA', parameter_value: 155 }
    ]);

    (prisma.holidays.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.holidays.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.time_reports.findMany as jest.Mock).mockResolvedValue([]);
  });

  describe('calculateNightHours', () => {
    it('should calculate night hours correctly (19:00 start)', () => {
      // 14:00 - 15:00 (Day)
      expect(calculateNightHours('14:00', '15:00').nightHours).toBe(0);

      // 20:00 - 21:00 (Night)
      expect(calculateNightHours('20:00', '21:00').nightHours).toBe(1);

      // 18:00 - 22:00 (1h Day + 3h Night: 19-22)
      expect(calculateNightHours('18:00', '22:00').nightHours).toBe(3);

      // 04:00 - 07:00 (2h Night + 1h Day: 04-06)
      expect(calculateNightHours('04:00', '07:00').nightHours).toBe(2);
    });
  });

  describe('isSundayDate', () => {
    it('should identify Sunday correctly', () => {
      // Use local time constructor: Year, MonthIndex (0-11), Day
      const sunday = new Date(2026, 0, 11); // Domingo 11 Ene 2026
      const monday = new Date(2026, 0, 12); // Lunes 12 Ene 2026

      expect(isSundayDate(sunday)).toBe(true);
      expect(isSundayDate(monday)).toBe(false);
    });
  });

  describe('calculateRecargo', () => {
    it('should calculate night surcharge correctly (35%)', async () => {
      const date = new Date(2026, 0, 15); // Jueves
      const result = await calculateRecargo(
        'NOCTURNA',
        date,
        '20:00',
        '21:00',
        10000
      );

      expect(result.percentage).toBe(35);
      expect(result.amount).toBe(3500);
    });

    it('should calculate Sunday surcharge correctly (80%)', async () => {
      const sunday = new Date(2026, 0, 11); // Domingo
      const result = await calculateRecargo(
        'DOMINICAL',
        sunday,
        '08:00',
        '17:00',
        10000
      );

      expect(result.percentage).toBe(80);
    });

    it('should calculate cumulative Sunday Night surcharge (35% + 80% = 115%)', async () => {
      const sunday = new Date(2026, 0, 11); // Domingo
      const result = await calculateRecargo(
        'NOCTURNA_DOMINICAL',
        sunday,
        '20:00',
        '21:00',
        10000
      );

      expect(result.percentage).toBe(115); // 35 + 80
    });
  });

  describe('validateTimeReport', () => {
    it('should validate maximum daily hours', async () => {
      const details = [
        { hourType: 'ORDINARIA', hours: 9 } // Excede 8 horas
      ];

      const result = await validateTimeReport(
        'user-id',
        new Date(),
        details as any
      );

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('límite diario');
    });

    it('should validate 12h max daily total constraint (Ley 2101)', async () => {
      const details = [
        { hourType: 'ORDINARIA', hours: 8 },
        { hourType: 'EXTRA_DIURNA', hours: 5 } // Total 13 > 12
      ];

      const result = await validateTimeReport(
        'user-id',
        new Date(),
        details as any
      );

      expect(result.isValid).toBe(false);
    });
  });
});
