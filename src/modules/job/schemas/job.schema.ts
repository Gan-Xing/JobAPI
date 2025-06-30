import { z } from 'zod';

// 搜索参数验证schema
export const jobSearchSchema = z.object({
  keywords: z.string().min(1, '关键词不能为空').max(100, '关键词过长'),
  location: z.string().max(100, '地点过长').optional(),
  workPlaceTypes: z.union([
    z.string(),
    z.array(z.string())
  ]).optional(),
  jobTypes: z.union([
    z.string(), 
    z.array(z.string())
  ]).optional(),
  experienceLevels: z.union([
    z.string(),
    z.array(z.string())
  ]).optional(),
  salaryLevel: z.string().optional(),
  datePosted: z.string().optional(),
  distance: z.enum(['0', '5', '10', '25', '50', '100']).optional(),
  sort: z.string().optional(),
  start: z.coerce.number().min(0).optional(),
  count: z.coerce.number().min(1).max(100).optional()
});

// 职位ID验证schema
export const jobIdSchema = z.object({
  jobId: z.string().min(1, '职位ID不能为空').max(50, '职位ID过长')
});

// Fastify schema格式
export const jobSearchFastifySchema = {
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

export const jobDetailFastifySchema = {
  params: {
    type: 'object',
    properties: {
      jobId: { type: 'string', minLength: 1, maxLength: 50 }
    },
    required: ['jobId']
  }
};

export type JobSearchInput = z.infer<typeof jobSearchSchema>;
export type JobIdInput = z.infer<typeof jobIdSchema>;