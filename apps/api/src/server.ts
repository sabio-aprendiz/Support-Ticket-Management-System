import { createApp } from './app.js';
import { config } from './config/index.js';
import { setLogLevel, logger } from './config/logger.js';

setLogLevel(config.LOG_LEVEL);

const app = createApp();

app.listen(config.PORT, () => {
  logger.info(`API server listening on port ${config.PORT}`);
});
