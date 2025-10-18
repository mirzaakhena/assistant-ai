/**
 * Logger configuration using Pino
 * IMPORTANT: Logs to stderr to avoid interfering with MCP stdio communication
 */

import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  // Serialize errors properly
  serializers: {
    error: pino.stdSerializers.err,
  },
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'HH:MM:ss',
      ignore: 'pid,hostname',
      // Output to stderr instead of stdout (critical for MCP stdio transport)
      destination: 2, // 2 = stderr
    },
  },
});
