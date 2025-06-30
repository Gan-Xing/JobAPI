"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_module_1 = require("./app.module");
const config_default_1 = __importDefault(require("@/config/config.default"));
const logger_1 = __importDefault(require("@/common/utils/logger"));
async function bootstrap() {
    try {
        const app = await (0, app_module_1.createApp)();
        await app.listen({
            port: config_default_1.default.server.port,
            host: config_default_1.default.server.host
        });
        logger_1.default.info({
            port: config_default_1.default.server.port,
            host: config_default_1.default.server.host,
            nodeEnv: process.env.NODE_ENV || 'development'
        }, '服务器启动成功');
    }
    catch (err) {
        logger_1.default.error(err, '服务器启动失败');
        process.exit(1);
    }
}
bootstrap();
