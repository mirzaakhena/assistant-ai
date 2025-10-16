#!/usr/bin/env node

/**
 * Standalone Test Script for WhatsApp Gateway
 * Test WhatsApp connection without AI Engine
 */

import { WhatsAppClient } from './whatsapp.js';
import { logger } from './logger.js';

async function main() {
  logger.info('=== WhatsApp Gateway Standalone Test ===');
  logger.info('Initializing WhatsApp client...');

  const client = new WhatsAppClient();

  try {
    // Initialize WhatsApp client
    await client.initialize();

    logger.info('WhatsApp client initialized successfully!');
    logger.info('Client is ready to use');

    // Test: Get recent chats
    logger.info('\n=== Test 1: Getting recent chats ===');
    const chats = await client.getChats(5);
    logger.info(`Found ${chats.length} chats:`);
    chats.forEach((chat, idx) => {
      logger.info(`${idx + 1}. ${chat.name} (${chat.isGroup ? 'Group' : 'Contact'})`);
      if (chat.lastMessage) {
        logger.info(`   Last: ${chat.lastMessage.body.substring(0, 50)}...`);
      }
    });

    // Test: Search contacts
    logger.info('\n=== Test 2: Searching contacts ===');
    logger.info('Enter search query (or press Enter to skip): ');

    // Wait for manual testing
    logger.info('\n=== Manual Testing Mode ===');
    logger.info('WhatsApp client is running. You can now:');
    logger.info('1. Send messages from your phone to test receiving');
    logger.info('2. Check chats are syncing properly');
    logger.info('3. Press Ctrl+C to stop');

    // Keep running
    process.on('SIGINT', async () => {
      logger.info('\n\nShutting down...');
      try {
        await client.destroy();
      } catch (error) {
        logger.error('Error during cleanup, forcing exit...');
      }
      process.exit(0);
    });

    // Listen for incoming messages
    logger.info('\n=== Listening for incoming messages... ===');

  } catch (error) {
    logger.error({ error }, 'Test failed');
    process.exit(1);
  }
}

main();
