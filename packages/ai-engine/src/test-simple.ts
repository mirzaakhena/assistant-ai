#!/usr/bin/env node

/**
 * Simple Test for Ollama Connection
 * Test direct Ollama connection without agent
 */

import 'dotenv/config';
import { ChatOllama } from '@langchain/ollama';
import { logger } from './logger.js';

async function main() {
  console.log('==============================================');
  console.log('  Simple Ollama Connection Test');
  console.log('==============================================\n');

  const model = process.env.OLLAMA_MODEL || 'qwen3:14b';
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

  console.log('Configuration:');
  console.log(`  Model: ${model}`);
  console.log(`  Base URL: ${baseUrl}`);
  console.log(`  Temperature: ${process.env.LLM_TEMPERATURE || '0.7'}\n`);

  try {
    logger.info('Connecting to Ollama...');

    const llm = new ChatOllama({
      model,
      baseUrl,
      temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
    });

    logger.info('✅ Connected to Ollama successfully!\n');

    // Test 1: Simple prompt
    console.log('Test 1: Simple prompt');
    console.log('Prompt: "Halo, siapa nama kamu?"');
    console.log('Response: ', { end: '' });

    const response1 = await llm.invoke('Halo, siapa nama kamu?');
    console.log(response1.content);
    console.log('');

    // Test 2: Indonesian language
    console.log('\nTest 2: Indonesian language understanding');
    console.log('Prompt: "Jelaskan apa itu AI dalam 2 kalimat"');
    console.log('Response: ', { end: '' });

    const response2 = await llm.invoke('Jelaskan apa itu AI dalam 2 kalimat');
    console.log(response2.content);
    console.log('');

    // Test 3: Reasoning
    console.log('\nTest 3: Simple reasoning');
    console.log('Prompt: "Berapa hasil dari 15 + 27?"');
    console.log('Response: ', { end: '' });

    const response3 = await llm.invoke('Berapa hasil dari 15 + 27?');
    console.log(response3.content);
    console.log('');

    console.log('\n✅ All tests passed!');
    console.log('\nOllama is working correctly with your model.');
    console.log('You can now proceed to test the full AI Engine.\n');

    process.exit(0);

  } catch (error) {
    logger.error({ error }, 'Test failed');
    console.error('\n❌ Failed to connect to Ollama');
    console.error('Error:', error instanceof Error ? error.message : String(error));
    console.error('\nTroubleshooting:');
    console.error('1. Check if Ollama is running:');
    console.error('   > ollama serve');
    console.error('');
    console.error('2. Check if model is downloaded:');
    console.error('   > ollama list');
    console.error('');
    console.error('3. Test Ollama directly:');
    console.error(`   > ollama run ${model} "Hello"`);
    console.error('');
    console.error('4. Check if port 11434 is accessible:');
    console.error('   > curl http://localhost:11434/api/tags');
    console.error('');
    process.exit(1);
  }
}

main();
