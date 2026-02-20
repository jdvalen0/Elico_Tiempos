/**
 * Utilidad de logging mejorada
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: any;
  userId?: string;
  ip?: string;
}

class Logger {
  private logLevel: LogLevel;

  constructor() {
    this.logLevel = (process.env.LOG_LEVEL as LogLevel) || LogLevel.INFO;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    const currentIndex = levels.indexOf(this.logLevel);
    const messageIndex = levels.indexOf(level);
    return messageIndex >= currentIndex;
  }

  private formatLog(entry: LogEntry): string {
    const { timestamp, level, message, data, userId, ip } = entry;
    let log = `[${timestamp}] [${level}] ${message}`;
    
    if (userId) log += ` | User: ${userId}`;
    if (ip) log += ` | IP: ${ip}`;
    if (data) log += ` | Data: ${JSON.stringify(data)}`;
    
    return log;
  }

  private writeLog(entry: LogEntry): void {
    if (!this.shouldLog(entry.level)) return;

    const formatted = this.formatLog(entry);

    switch (entry.level) {
      case LogLevel.DEBUG:
        console.debug(formatted);
        break;
      case LogLevel.INFO:
        console.info(formatted);
        break;
      case LogLevel.WARN:
        console.warn(formatted);
        break;
      case LogLevel.ERROR:
        console.error(formatted);
        break;
    }
  }

  debug(message: string, data?: any, userId?: string, ip?: string): void {
    this.writeLog({
      timestamp: new Date().toISOString(),
      level: LogLevel.DEBUG,
      message,
      data,
      userId,
      ip
    });
  }

  info(message: string, data?: any, userId?: string, ip?: string): void {
    this.writeLog({
      timestamp: new Date().toISOString(),
      level: LogLevel.INFO,
      message,
      data,
      userId,
      ip
    });
  }

  warn(message: string, data?: any, userId?: string, ip?: string): void {
    this.writeLog({
      timestamp: new Date().toISOString(),
      level: LogLevel.WARN,
      message,
      data,
      userId,
      ip
    });
  }

  error(message: string, error?: Error | any, userId?: string, ip?: string): void {
    this.writeLog({
      timestamp: new Date().toISOString(),
      level: LogLevel.ERROR,
      message,
      data: error ? {
        message: error.message,
        stack: error.stack,
        ...error
      } : undefined,
      userId,
      ip
    });
  }
}

export const logger = new Logger();
