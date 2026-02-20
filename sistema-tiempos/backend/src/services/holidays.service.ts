import prisma from '../utils/prismaClient';

export interface Holiday {
  id: string;
  date: Date;
  name: string;
  isNational: boolean;
}

/**
 * Obtiene los días festivos de un año
 */
export async function getHolidays(year: number): Promise<Holiday[]> {
  const holidays = await prisma.holidays.findMany({
    where: {
      OR: [
        { year: year },
        { year: null } // Festivos que aplican todos los años
      ]
    }
  });

  return holidays.map(h => ({
    id: h.id,
    date: h.date,
    name: h.name,
    isNational: h.is_national
  }));
}

/**
 * Verifica si una fecha es festivo
 */
export async function checkIfHoliday(date: Date): Promise<boolean> {
  const year = date.getFullYear();
  const holidays = await getHolidays(year);
  const dateStr = date.toISOString().split('T')[0];

  return holidays.some(h => {
    const holidayDateStr = h.date.toISOString().split('T')[0];
    return holidayDateStr === dateStr;
  });
}
