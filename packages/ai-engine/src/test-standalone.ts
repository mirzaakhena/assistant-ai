#!/usr/bin/env node

/**
 * Standalone Test for AI Engine
 * Test AI Engine without WhatsApp Gateway
 */

import 'dotenv/config';
import { AgentOrchestrator } from './agent.js';
import { logger } from './logger.js';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log('==============================================');
  console.log('  AI Engine Standalone Test');
  console.log('  Testing Ollama Integration');
  console.log('==============================================\n');

  // Show current configuration
  console.log('Configuration:');
  console.log(`  LLM Provider: ${process.env.LLM_PROVIDER || 'ollama'}`);
  console.log(`  Ollama Model: ${process.env.OLLAMA_MODEL || 'qwen3:14b'}`);
  console.log(`  Ollama URL: ${process.env.OLLAMA_BASE_URL || 'http://localhost:11434'}`);
  console.log(`  Temperature: ${process.env.LLM_TEMPERATURE || '0.7'}\n`);

  logger.info('Initializing AI Engine without MCP servers...');

  try {
    // Note: We'll need to modify agent to allow initialization without MCP
    const orchestrator = new AgentOrchestrator();

    logger.info('Initializing orchestrator...');
    // This will fail because it needs WhatsApp MCP server
    // We need to create a test version

    await orchestrator.initialize();

    logger.info('✅ AI Engine initialized successfully!\n');

    // Interactive chat
    let running = true;

    while (running) {
      const input = await question('\nYou: ');

      if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
        running = false;
        break;
      }

      if (!input.trim()) {
        continue;
      }

      try {
        console.log('AI: Thinking...');
        const response = await orchestrator.processMessage(input);
        console.log(`AI: ${response}\n`);
      } catch (error) {
        console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    console.log('\n👋 Goodbye!');
    await orchestrator.shutdown();
    rl.close();
    process.exit(0);

  } catch (error) {
    logger.error({ error }, 'Test failed');
    console.error('\n❌ Failed to initialize AI Engine');
    console.error('Error:', error instanceof Error ? error.message : String(error));
    console.error('\nPlease check:');
    console.error('1. Ollama is running: ollama serve');
    console.error('2. Model is downloaded: ollama list');
    console.error('3. Environment variables in .env');
    rl.close();
    process.exit(1);
  }
}

main();
