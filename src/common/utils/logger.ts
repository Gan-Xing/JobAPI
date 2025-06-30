import pino from 'pino';
import config from '@/config/config.default';

// 创建日志实例
const logger = pino({
  level: config.logging.level,
  transport: config.logging.pretty ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'yyyy-mm-dd HH:MM:ss',
      ignore: 'pid,hostname'
    }
  } : undefined,
  formatters: {
    level: (label) => {
      return { level: label };
    }
  }
});

// 扩展日志功能
export const createLogger = (component: string) => {
  return logger.child({ component });
};

export default logger;