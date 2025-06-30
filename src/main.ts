import { createApp } from './app.module';
import config from '@/config/config.default';
import logger from '@/common/utils/logger';

async function bootstrap() {
  try {
    const app = await createApp();
    
    await app.listen({
      port: config.server.port,
      host: config.server.host
    });
    
    logger.info({
      port: config.server.port,
      host: config.server.host,
      nodeEnv: process.env.NODE_ENV || 'development'
    }, '服务器启动成功');
    
  } catch (err) {
    logger.error(err, '服务器启动失败');
    process.exit(1);
  }
}

bootstrap();