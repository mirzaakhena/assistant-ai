#!/usr/bin/env node

/**
 * Interactive Test Script for WhatsApp Gateway
 * Test WhatsApp operations interactively
 */

import { WhatsAppClient } from './whatsapp.js';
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
  console.log('  WhatsApp Gateway Interactive Test');
  console.log('==============================================\n');

  const client = new WhatsAppClient();

  try {
    logger.info('Initializing WhatsApp client...');
    logger.info('Please scan QR code with your phone when it appears\n');

    await client.initialize();

    logger.info('\n✅ WhatsApp connected successfully!\n');

    let running = true;

    while (running) {
      console.log('\n==============================================');
      console.log('Available Commands:');
      console.log('1. List recent chats');
      console.log('2. Search contacts');
      console.log('3. Get messages from a chat');
      console.log('4. Send a message');
      console.log('5. Exit');
      console.log('==============================================');

      const choice = await question('\nEnter your choice (1-5): ');

      switch (choice.trim()) {
        case '1': {
          const limit = await question('How many chats to display? (default: 10): ');
          const chats = await client.getChats(parseInt(limit) || 10);

          console.log(`\n📋 Found ${chats.length} chats:\n`);
          chats.forEach((chat, idx) => {
            console.log(`${idx + 1}. ${chat.name}`);
            console.log(`   Type: ${chat.isGroup ? 'Group' : 'Contact'}`);
            console.log(`   Unread: ${chat.unreadCount}`);
            console.log(`   ID: ${chat.id}`);
            if (chat.lastMessage) {
              const preview = chat.lastMessage.body.length > 60
                ? chat.lastMessage.body.substring(0, 60) + '...'
                : chat.lastMessage.body;
              console.log(`   Last message: ${preview}`);
            }
            console.log('');
          });
          break;
        }

        case '2': {
          const query = await question('Enter search query: ');
          const contacts = await client.searchContacts(query);

          console.log(`\n👥 Found ${contacts.length} contacts:\n`);
          contacts.forEach((contact, idx) => {
            console.log(`${idx + 1}. ${contact.name}`);
            console.log(`   Number: ${contact.number}`);
            console.log(`   ID: ${contact.id}`);
            console.log(`   Is Contact: ${contact.isMyContact ? 'Yes' : 'No'}`);
            console.log('');
          });
          break;
        }

        case '3': {
          const phoneNumber = await question('Enter phone number or chat ID: ');
          const limit = await question('How many messages to retrieve? (default: 10): ');

          try {
            const messages = await client.getMessages(phoneNumber, parseInt(limit) || 10);

            console.log(`\n💬 Found ${messages.length} messages:\n`);
            messages.forEach((msg, idx) => {
              const direction = msg.fromMe ? '➡️ You' : '⬅️ Them';
              const time = new Date(msg.timestamp * 1000).toLocaleString();
              console.log(`${idx + 1}. [${time}] ${direction}`);
              console.log(`   ${msg.body}`);
              console.log('');
            });
          } catch (error) {
            console.error(`❌ Error: ${error instanceof Error ? error.message : String(error)}`);
          }
          break;
        }

        case '4': {
          const phoneNumber = await question('Enter phone number (e.g., 628123456789): ');
          const message = await question('Enter message: ');

          try {
            await client.sendMessage(phoneNumber, message);
            console.log('\n✅ Message sent successfully!');
          } catch (error) {
            console.error(`\n❌ Error: ${error instanceof Error ? error.message : String(error)}`);
          }
          break;
        }

        case '5': {
          running = false;
          break;
        }

        default:
          console.log('\n❌ Invalid choice. Please enter 1-5.');
      }
    }

    console.log('\n👋 Goodbye! Cleaning up...');
    rl.close();

    try {
      await client.destroy();
      process.exit(0);
    } catch (error) {
      console.error('Error during cleanup, forcing exit...');
      process.exit(0);
    }

  } catch (error) {
    logger.error({ error }, 'Test failed');
    rl.close();
    process.exit(1);
  }
}

main();
