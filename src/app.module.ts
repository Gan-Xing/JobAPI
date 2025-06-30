import Fastify from 'fastify';
import config from '@/config/config.default';
import { errorHandlerPlugin } from '@/common/middleware/error-handler';
import jobModule from './modules/job/job.module';

/** 创建并返回 Fastify 应用 */
export async function createApp() {
  const app = Fastify({
    logger: {
      level: config.logging.level,
      transport: config.logging.pretty ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'yyyy-mm-dd HH:MM:ss',
          ignore: 'pid,hostname'
        }
      } : undefined
    },
    genReqId: () => {
      return Date.now().toString(36) + Math.random().toString(36).substring(2);
    }
  });

  // 注册请求上下文插件 - 用于请求ID追踪
  await app.register(import('@fastify/request-context'));

  // 注册全局错误处理
  await app.register(errorHandlerPlugin);

  // 添加请求日志中间件 - 只在调试模式下记录详细日志
  if (config.logging.level === 'debug') {
    app.addHook('onRequest', async (request) => {
      request.log.debug({
        requestId: request.id,
        method: request.method,
        url: request.url,
        query: request.query
      }, 'Request received');
    });
  }

  app.addHook('onResponse', async (request, reply) => {
    const level = reply.statusCode >= 400 ? 'warn' : 'debug';
    request.log[level]({
      requestId: request.id,
      statusCode: reply.statusCode,
      responseTime: Math.round(reply.elapsedTime)
    }, `${request.method} ${request.url} - ${reply.statusCode}`);
  });

  // 健康检查端点
  app.get('/health', async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0'
    };
  });

  // 注册 Job 模块，挂载到 /api/job
  await app.register(jobModule, { prefix: '/api/job' });

  return app;
}