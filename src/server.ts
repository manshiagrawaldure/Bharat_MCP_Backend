import { app } from './app';
import { env } from './config/config';
import { connectDatabase } from './config/database';
import { logger } from './config/logger';
import { scheduleTokenCleanup } from './jobs/cleanup-tokens.job';

const start = async () => {
  try {
    await connectDatabase();
    scheduleTokenCleanup();
    app.listen(env.port, () => {
      logger.info(`Server running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    logger.error({ err }, 'Failed to start server');
    process.exit(1);
  }
};

start();

