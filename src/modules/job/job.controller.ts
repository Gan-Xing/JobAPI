import {
  FastifyPluginAsync,
  FastifyReply,
  FastifyRequest,
} from 'fastify';
import { JobService } from './job.service';
import { JobSearchParams } from './dto/job-search.dto';

/**
 * Fastify 插件写法，符合 register() 要求
 */
const jobController: FastifyPluginAsync = async (app) => {
  const service = new JobService();

  /**
   * GET /api/job/search
   * 接收所有 querystring 字段，转交给 JobService
   */
  app.get(
    '/search',
    async (
      req: FastifyRequest<{ Querystring: Partial<JobSearchParams> }>,
      reply: FastifyReply,
    ) => {
      const query = req.query as JobSearchParams;
      console.log('请求参数:', query);

      console.time('总处理时间');

      if (!query.keywords) {
        return reply.code(400).send({ error: 'keywords 参数必填' });
      }

      try {
        const data = await service.searchJobs(query);
        console.timeEnd('总处理时间');
        reply.send(data);
      } catch (err: any) {
        console.timeEnd('总处理时间');
        reply.code(500).send({ error: err.message });
      }
    },
  );
};

export default jobController;