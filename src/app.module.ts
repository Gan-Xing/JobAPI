// src/app.module.ts
import Fastify from 'fastify';
import jobModule from './modules/job/job.module';

/** 创建并返回 Fastify 应用 */
export async function createApp() {
  const app = Fastify({ logger: true });

  // 注册 Job 模块，挂载到 /api/job
  await app.register(jobModule, { prefix: '/api/job' });

  // 若后续有更多模块，可在此继续 register
  return app;
}