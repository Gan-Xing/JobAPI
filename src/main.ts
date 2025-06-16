import { createApp } from './app.module';

const PORT = process.env.PORT ? Number(process.env.PORT) : 8000;

async function bootstrap() {
  const app = await createApp();
  app.listen({ port: PORT }, (err, address) => {
    if (err) throw err;
    app.log.info(`服务启动: ${address}`);
  });
}

bootstrap();