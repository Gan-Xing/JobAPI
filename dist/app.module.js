"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const fastify_1 = __importDefault(require("fastify"));
const config_default_1 = __importDefault(require("@/config/config.default"));
const error_handler_1 = require("@/common/middleware/error-handler");
const job_module_1 = __importDefault(require("./modules/job/job.module"));
/** 创建并返回 Fastify 应用 */
async function createApp() {
    const app = (0, fastify_1.default)({
        logger: {
            level: config_default_1.default.logging.level,
            transport: config_default_1.default.logging.pretty ? {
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
    await app.register(Promise.resolve().then(() => __importStar(require('@fastify/request-context'))));
    // 注册全局错误处理
    await app.register(error_handler_1.errorHandlerPlugin);
    // 添加请求日志中间件 - 只在调试模式下记录详细日志
    if (config_default_1.default.logging.level === 'debug') {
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
    await app.register(job_module_1.default, { prefix: '/api/job' });
    return app;
}
