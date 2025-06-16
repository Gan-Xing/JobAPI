// src/modules/job/job.module.ts
import { FastifyInstance } from 'fastify';
import jobController from './job.controller';

export default async function jobModule(app: FastifyInstance) {
  // 挂载路由到 /api/job/**
  await app.register(jobController, { prefix: '/' });
}