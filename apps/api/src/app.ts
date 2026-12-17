import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import Fastify from 'fastify';
import { config } from './config.js';
import { prisma } from './db.js';
import { healthSchema, openapiInfo } from './openapi.js';
import { registerRoutes } from './routes.js';

export async function buildApp() {
  const app = Fastify({ logger: true });
  await app.register(cors, { origin: config.CORS_ORIGIN });

  await app.register(swagger, {
    openapi: {
      openapi: '3.0.3',
      info: openapiInfo,
      tags: [
        { name: 'Données', description: 'Statistiques Covid-19 utilisées par le tableau de bord' },
        { name: 'Système', description: 'État du service' },
      ],
    },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  app.get('/health', { schema: healthSchema }, async () => {
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  });

  await registerRoutes(app);

  return app;
}
