import {
  FastifyPluginAsync,
  FastifyReply,
  FastifyRequest,
} from 'fastify';
import { JobService } from './job.service';
import { JobSearchParams } from './dto/job-search.dto';
import { jobSearchFastifySchema, jobDetailFastifySchema } from './schemas/job.schema';
import { createLogger } from '@/common/utils/logger';
import { AppError } from '@/common/middleware/error-handler';

/**
 * Fastify 插件写法，符合 register() 要求
 */
const jobController: FastifyPluginAsync = async (app) => {
  // 支持依赖注入，便于测试
  const service = (app as any).jobService || new JobService();
  const logger = createLogger('JobController');

  /**
   * GET /api/job/search
   * 接收所有 querystring 字段，转交给 JobService
   */
  app.get(
    '/search',
    { schema: jobSearchFastifySchema },
    async (
      req: FastifyRequest<{ Querystring: JobSearchParams }>,
      reply: FastifyReply,
    ) => {
      const query = req.query;

      logger.debug({
        requestId: req.id,
        query
      }, 'Job search request');

      try {
        const result = await service.searchJobs(query);
        
        logger.debug({
          requestId: req.id,
          jobCount: result.jobs.length
        }, 'Job search completed');

        reply.send({
          success: true,
          data: result.jobs,
          count: result.jobs.length,
          requestId: req.id
        });
      } catch (err: any) {
        logger.error({
          requestId: req.id,
          error: err.message,
          query
        }, 'Job search failed');
        
        throw new AppError(err.message, 500, 'SEARCH_ERROR');
      }
    },
  );

  /**
   * GET /api/job/detail/:id
   * 获取职位详细信息
   */
  app.get(
    '/detail/:jobId',
    { schema: jobDetailFastifySchema },
    async (
      req: FastifyRequest<{ 
        Params: { jobId: string };
      }>,
      reply: FastifyReply,
    ) => {
      const { jobId } = req.params;

      logger.debug({
        requestId: req.id,
        jobId
      }, 'Job detail request');

      try {
        const result = await service.getJobDetail(jobId);
        
        logger.debug({
          requestId: req.id,
          jobId
        }, 'Job detail completed');

        reply.send({
          success: true,
          data: result,
          requestId: req.id
        });
      } catch (err: any) {
        logger.error({
          requestId: req.id,
          jobId,
          error: err.message
        }, 'Job detail failed');
        
        throw new AppError(err.message, 500, 'DETAIL_ERROR');
      }
    },
  );
};

export default jobController;