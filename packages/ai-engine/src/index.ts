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

    // Start auto-reply message loop
    const pollIntervalMs = parseInt(process.env.MESSAGE_POLL_INTERVAL || '3000');
    logger.info({ pollIntervalMs }, 'Starting auto-reply message loop');
    orchestrator.startMessageLoop(pollIntervalMs);

    logger.info('🤖 AI Assistant is now active and watching WhatsApp messages!');
    logger.info('📱 Send a WhatsApp message to your AI number to get a response');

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
