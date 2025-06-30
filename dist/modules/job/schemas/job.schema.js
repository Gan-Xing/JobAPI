"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jobDetailFastifySchema = exports.jobSearchFastifySchema = exports.jobIdSchema = exports.jobSearchSchema = void 0;
const zod_1 = require("zod");
// 搜索参数验证schema
exports.jobSearchSchema = zod_1.z.object({
    keywords: zod_1.z.string().min(1, '关键词不能为空').max(100, '关键词过长'),
    location: zod_1.z.string().max(100, '地点过长').optional(),
    workPlaceTypes: zod_1.z.union([
        zod_1.z.string(),
        zod_1.z.array(zod_1.z.string())
    ]).optional(),
    jobTypes: zod_1.z.union([
        zod_1.z.string(),
        zod_1.z.array(zod_1.z.string())
    ]).optional(),
    experienceLevels: zod_1.z.union([
        zod_1.z.string(),
        zod_1.z.array(zod_1.z.string())
    ]).optional(),
    salaryLevel: zod_1.z.string().optional(),
    datePosted: zod_1.z.string().optional(),
    distance: zod_1.z.enum(['0', '5', '10', '25', '50', '100']).optional(),
    sort: zod_1.z.string().optional(),
    start: zod_1.z.coerce.number().min(0).optional(),
    count: zod_1.z.coerce.number().min(1).max(100).optional()
});
// 职位ID验证schema
exports.jobIdSchema = zod_1.z.object({
    jobId: zod_1.z.string().min(1, '职位ID不能为空').max(50, '职位ID过长')
});
// Fastify schema格式
exports.jobSearchFastifySchema = {
    querystring: {
        type: 'object',
        properties: {
            keywords: { type: 'string', minLength: 1, maxLength: 100 },
            location: { type: 'string', maxLength: 100 },
            workPlaceTypes: {
                oneOf: [
                    { type: 'string' },
                    { type: 'array', items: { type: 'string' } }
                ]
            },
            jobTypes: {
                oneOf: [
                    { type: 'string' },
                    { type: 'array', items: { type: 'string' } }
                ]
            },
            experienceLevels: {
                oneOf: [
                    { type: 'string' },
                    { type: 'array', items: { type: 'string' } }
                ]
            },
            salaryLevel: { type: 'string' },
            datePosted: { type: 'string' },
            distance: {
                type: 'string',
                enum: ['0', '5', '10', '25', '50', '100']
            },
            sort: { type: 'string' },
            start: { type: 'number', minimum: 0 },
            count: { type: 'number', minimum: 1, maximum: 100 }
        },
        required: ['keywords']
    }
};
exports.jobDetailFastifySchema = {
    params: {
        type: 'object',
        properties: {
            jobId: { type: 'string', minLength: 1, maxLength: 50 }
        },
        required: ['jobId']
    }
};
