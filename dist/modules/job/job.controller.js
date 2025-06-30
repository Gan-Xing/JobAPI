"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const job_service_1 = require("./job.service");
const job_schema_1 = require("./schemas/job.schema");
const logger_1 = require("@/common/utils/logger");
const error_handler_1 = require("@/common/middleware/error-handler");
/**
 * Fastify 插件写法，符合 register() 要求
 */
const jobController = async (app) => {
    // 支持依赖注入，便于测试
    const service = app.jobService || new job_service_1.JobService();
    const logger = (0, logger_1.createLogger)('JobController');
    /**
     * GET /api/job/search
     * 接收所有 querystring 字段，转交给 JobService
     */
    app.get('/search', { schema: job_schema_1.jobSearchFastifySchema }, async (req, reply) => {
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
        }
        catch (err) {
            logger.error({
                requestId: req.id,
                error: err.message,
                query
            }, 'Job search failed');
            throw new error_handler_1.AppError(err.message, 500, 'SEARCH_ERROR');
        }
    });
    /**
     * GET /api/job/detail/:id
     * 获取职位详细信息
     */
    app.get('/detail/:jobId', { schema: job_schema_1.jobDetailFastifySchema }, async (req, reply) => {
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
        }
        catch (err) {
            logger.error({
                requestId: req.id,
                jobId,
                error: err.message
            }, 'Job detail failed');
            throw new error_handler_1.AppError(err.message, 500, 'DETAIL_ERROR');
        }
    });
};
exports.default = jobController;
