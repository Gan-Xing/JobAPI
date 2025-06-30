import { FastifyInstance, FastifyError } from 'fastify';
import { createLogger } from '@/common/utils/logger';

const logger = createLogger('ErrorHandler');

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
  validation?: any[];
}

// 自定义错误类
export class AppError extends Error implements ApiError {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// 错误处理插件
export const errorHandlerPlugin = async (fastify: FastifyInstance) => {
  // 设置全局错误处理器
  fastify.setErrorHandler(async (error: FastifyError, request, reply) => {
    const requestId = request.id;
    
    // 记录错误日志
    logger.error({
      requestId,
      error: {
        name: error.name,
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
        stack: error.stack
      },
      url: request.url,
      method: request.method,
      query: request.query,
      params: request.params
    }, 'Request error occurred');

    // 处理不同类型的错误
    let statusCode = 500;
    let message = 'Internal Server Error';
    let code = 'INTERNAL_ERROR';

    if (error.statusCode) {
      statusCode = error.statusCode;
    }

    if (error.name === 'ValidationError' || error.code === 'FST_ERR_VALIDATION') {
      statusCode = 400;
      message = 'Validation Error';
      code = 'VALIDATION_ERROR';
    } else if (error.name === 'AppError') {
      statusCode = (error as AppError).statusCode;
      message = error.message;
      code = (error as AppError).code || 'APP_ERROR';
    } else if (error.code === 'FST_ERR_NOT_FOUND') {
      statusCode = 404;
      message = 'Not Found';
      code = 'NOT_FOUND';
    } else if (statusCode >= 400 && statusCode < 500) {
      message = error.message || 'Bad Request';
      code = 'CLIENT_ERROR';
    } else {
      message = 'Internal Server Error';
    }

    // 响应错误信息
    await reply.status(statusCode).send({
      success: false,
      error: {
        code,
        message,
        requestId,
        // 开发环境返回详细错误信息
        ...(process.env.NODE_ENV === 'development' && {
          details: error.message,
          stack: error.stack
        }),
        // 验证错误返回具体字段信息
        ...(error.validation && { validation: error.validation })
      }
    });
  });

  // 处理未捕获的异常
  process.on('uncaughtException', (error) => {
    logger.fatal({ error }, 'Uncaught exception');
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    logger.fatal({ reason, promise }, 'Unhandled promise rejection');
    process.exit(1);
  });
};