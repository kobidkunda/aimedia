import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: ['*.authorization', '*.apiKey', '*.secret', '*.token', 'req.headers.authorization'],
});

export type Metric = {
  name: string;
  value: number;
  labels?: Record<string, string>;
};

export function metric(m: Metric) {
  logger.info({ metric: m }, 'metric');
}

export function redact(value: unknown): unknown {
  if (typeof value === 'string' && value.length > 8) {
    return `${value.slice(0, 3)}...redacted`;
  }

  return value;
}

export default logger;
