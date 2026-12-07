import { startServer } from './app.js';
import { logger } from './utils/logger.js';
import config from './config/env.js';
import { seedDemoData } from './scripts/seed.js';
import { countProducts } from './repositories/productRepository.js';

async function main() {
  const server = await startServer();
  try {
    const productCount = await countProducts();
    if (productCount === 0 && process.env.SEED_DEMO !== 'false') {
      await seedDemoData();
      logger.info('Demo data seeded', { products: 2 });
    }
  } catch (err) {
    logger.warn('Demo seed skipped', { error: err.message });
  }
  const shutdown = async () => {
    logger.info('Shutting down Jaquar Catalogue API');
    server.close(async () => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 10000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  logger.error('Failed to start Jaquar Catalogue API', { error: err.message });
  process.exit(1);
});
