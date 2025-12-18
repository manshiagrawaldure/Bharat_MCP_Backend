import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env, isDev } from './config/config';
import { logger } from './config/logger';
import { rootRouter } from './routes';

const app = express();

app.set('trust proxy', 1);

app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true
  })
);
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const generalLimiter = rateLimit({
  windowMs: env.rateLimitWindowMinutes * 60 * 1000,
  max: env.rateLimitMaxAttempts * 20, // relaxed global limiter
  standardHeaders: true,
  legacyHeaders: false
});

if (!isDev) {
  app.use(generalLimiter);
}

app.use((req, _res, next) => {
  logger.debug({ method: req.method, url: req.url }, 'Incoming request');
  next();
});

app.use(env.apiBaseUrl, rootRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = 500;
  const message = isDev ? err.message : 'Internal server error';
  logger.error({ err }, 'Unhandled error');
  res.status(status).json({ message });
});

export { app };

