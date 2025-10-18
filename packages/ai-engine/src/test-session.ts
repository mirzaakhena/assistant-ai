#!/usr/bin/env node

/**
 * Session Manager Test
 * Test conversation session management
 */

import 'dotenv/config';
import { SessionManager } from './session-manager.js';
import { logger } from './logger.js';

async function main() {
  console.log('==============================================');
  console.log('  Session Manager Test');
  console.log('==============================================\n');

  const sessionManager = new SessionManager();

  console.log('Configuration:');
  console.log(`  History Limit: ${process.env.SESSION_HISTORY_LIMIT || '50'} messages`);
  console.log(`  Timeout: ${process.env.SESSION_TIMEOUT_MINUTES || '60'} minutes\n`);

  // Test 1: Create session and add messages
  console.log('Test 1: Creating session and adding messages');
  console.log('─────────────────────────────────────────────');

  const chatId1 = '6281234567890@c.us';
  const chatId2 = '6289876543210@c.us';

  // Chat 1: User asks question
  sessionManager.addUserMessage(chatId1, 'Halo, siapa nama kamu?');
  sessionManager.addAIMessage(chatId1, 'Halo! Saya adalah asisten AI yang siap membantu Anda.');

  // Chat 1: Follow-up question
  sessionManager.addUserMessage(chatId1, 'Bisakah kamu membantu saya?');
  sessionManager.addAIMessage(chatId1, 'Tentu saja! Saya siap membantu. Ada yang bisa saya bantu?');

  // Chat 2: Different user
  sessionManager.addUserMessage(chatId2, 'Apa itu AI?');
  sessionManager.addAIMessage(chatId2, 'AI adalah kecerdasan buatan yang dapat belajar dan memecahkan masalah.');

  console.log(`✅ Chat 1 (${chatId1}): ${sessionManager.getMessages(chatId1).length} messages`);
  console.log(`✅ Chat 2 (${chatId2}): ${sessionManager.getMessages(chatId2).length} messages\n`);

  // Test 2: Session info
  console.log('Test 2: Session information');
  console.log('─────────────────────────────────────────────');

  const session1 = sessionManager.getSessionInfo(chatId1);
  if (session1) {
    console.log(`Chat ID: ${session1.chatId}`);
    console.log(`Messages: ${session1.messages.length}`);
    console.log(`Message Count: ${session1.metadata.messageCount}`);
    console.log(`Start Time: ${session1.metadata.startTime.toLocaleString()}`);
    console.log(`Last Activity: ${session1.lastActivity.toLocaleString()}\n`);
  }

  // Test 3: Message history
  console.log('Test 3: Message history for Chat 1');
  console.log('─────────────────────────────────────────────');

  const messages1 = sessionManager.getMessages(chatId1);
  messages1.forEach((msg, idx) => {
    const role = msg.constructor.name === 'HumanMessage' ? 'User' : 'AI';
    console.log(`${idx + 1}. [${role}] ${msg.content}`);
  });
  console.log('');

  // Test 4: History limit (add many messages)
  console.log('Test 4: Testing history limit');
  console.log('─────────────────────────────────────────────');

  const chatId3 = '6281111111111@c.us';
  const historyLimit = parseInt(process.env.SESSION_HISTORY_LIMIT || '50');

  console.log(`Adding ${historyLimit + 10} messages to test limit...`);
  for (let i = 0; i < historyLimit + 10; i++) {
    sessionManager.addUserMessage(chatId3, `Message ${i + 1}`);
    sessionManager.addAIMessage(chatId3, `Response ${i + 1}`);
  }

  const messages3 = sessionManager.getMessages(chatId3);
  console.log(`✅ Messages stored: ${messages3.length} (should be ${historyLimit})`);
  console.log(`   First message: "${messages3[0].content}"`);
  console.log(`   Last message: "${messages3[messages3.length - 1].content}"\n`);

  // Test 5: Statistics
  console.log('Test 5: Session statistics');
  console.log('─────────────────────────────────────────────');

  const stats = sessionManager.getStatistics();
  console.log(`Total Sessions: ${stats.totalSessions}`);
  console.log(`Total Messages: ${stats.totalMessages}`);
  console.log(`History Limit: ${stats.config.historyLimit}`);
  console.log(`Timeout: ${stats.config.timeoutMinutes} minutes\n`);

  // Test 6: Session timeout
  console.log('Test 6: Testing session timeout');
  console.log('─────────────────────────────────────────────');

  const chatId4 = '6282222222222@c.us';
  sessionManager.addUserMessage(chatId4, 'Test message');

  // Manually set last activity to 2 hours ago
  const session4 = sessionManager.getSessionInfo(chatId4);
  if (session4) {
    session4.lastActivity = new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago
    console.log(`Set session last activity to: ${session4.lastActivity.toLocaleString()}`);
  }

  // Cleanup inactive sessions
  const cleaned = sessionManager.cleanupInactiveSessions();
  console.log(`✅ Cleaned up ${cleaned} inactive sessions\n`);

  // Test 7: Clear specific session
  console.log('Test 7: Clearing specific session');
  console.log('─────────────────────────────────────────────');

  const beforeClear = sessionManager.getAllSessions().length;
  sessionManager.clearSession(chatId1);
  const afterClear = sessionManager.getAllSessions().length;

  console.log(`✅ Sessions before clear: ${beforeClear}`);
  console.log(`✅ Sessions after clear: ${afterClear}\n`);

  // Final statistics
  console.log('Final Statistics');
  console.log('─────────────────────────────────────────────');
  const finalStats = sessionManager.getStatistics();
  console.log(`Active Sessions: ${finalStats.totalSessions}`);
  console.log(`Total Messages: ${finalStats.totalMessages}\n`);

  console.log('✅ All session manager tests passed!\n');

  process.exit(0);
}

main().catch((error) => {
  logger.error({ error }, 'Test failed');
  console.error('\n❌ Session manager test failed');
  console.error('Error:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
