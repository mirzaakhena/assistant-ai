#!/usr/bin/env node

/**
 * AI Engine - LangGraph Agent with MCP Integration
 * Main entry point for the AI assistant
 */

import 'dotenv/config';
import { AgentOrchestrator } from './agent.js';
import { logger } from './logger.js';

async function main() {
  logger.info('Starting AI Engine...');

  try {
    const orchestrator = new AgentOrchestrator();
    await orchestrator.initialize();

    logger.info('AI Engine initialized successfully');

    // Keep the process running
    process.on('SIGINT', async () => {
      logger.info('Shutting down AI Engine...');
      await orchestrator.shutdown();
      process.exit(0);
    });

    // Handle uncaught errors
    process.on('unhandledRejection', (error) => {
      logger.error({ error }, 'Unhandled promise rejection');
    });

  } catch (error) {
    logger.error({ error }, 'Failed to start AI Engine');
    process.exit(1);
  }
}

main();
