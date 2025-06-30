"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLogger = void 0;
const pino_1 = __importDefault(require("pino"));
const config_default_1 = __importDefault(require("@/config/config.default"));
// 创建日志实例
const logger = (0, pino_1.default)({
    level: config_default_1.default.logging.level,
    transport: config_default_1.default.logging.pretty ? {
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'yyyy-mm-dd HH:MM:ss',
            ignore: 'pid,hostname'
        }
    } : undefined,
    formatters: {
        level: (label) => {
            return { level: label };
        }
    }
});
// 扩展日志功能
const createLogger = (component) => {
    return logger.child({ component });
};
exports.createLogger = createLogger;
exports.default = logger;
