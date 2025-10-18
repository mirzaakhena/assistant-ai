/**
 * WhatsApp Client Wrapper
 * Handles WhatsApp Web.js client operations
 */

import WhatsAppWebJS from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { logger } from './logger.js';
import path from 'path';
import { fileURLToPath } from 'url';

const { Client, LocalAuth } = WhatsAppWebJS;

// Get the directory where this file is located
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface WhatsAppMessage {
  id: string;
  from: string;
  to: string;
  body: string;
  timestamp: number;
  fromMe: boolean;
}

export interface WhatsAppChat {
  id: string;
  name: string;
  isGroup: boolean;
  unreadCount: number;
  lastMessage?: {
    body: string;
    timestamp: number;
  };
}

export interface WhatsAppContact {
  id: string;
  name: string;
  number: string;
  isMyContact: boolean;
}

export class WhatsAppClient {
  private client: any;
  private isReady: boolean = false;
  private pendingMessages: WhatsAppMessage[] = [];

  constructor() {
    // Use absolute path for auth data to ensure consistency regardless of CWD
    // Auth data stored in whatsapp-gateway directory
    const authDataPath = path.resolve(__dirname, '../.wwebjs_auth');

    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: authDataPath,
      }),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      },
    });

    logger.info({ authDataPath }, 'WhatsApp auth data path');
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.client.on('qr', (qr: any) => {
      logger.info('QR Code received, scan with your WhatsApp:');
      // Generate QR code to a string and log to stderr (safe for MCP stdio)
      qrcode.generate(qr, { small: true }, (qrCode) => {
        // Output to stderr via console.error (doesn't interfere with MCP stdout)
        console.error(qrCode);
      });
    });

    this.client.on('ready', () => {
      logger.info('WhatsApp client is ready!');
      this.isReady = true;
    });

    this.client.on('authenticated', () => {
      logger.info('WhatsApp client authenticated');
    });

    this.client.on('auth_failure', (msg: any) => {
      logger.error({ msg }, 'WhatsApp authentication failed');
    });

    this.client.on('disconnected', (reason: any) => {
      logger.warn({ reason }, 'WhatsApp client disconnected');
      this.isReady = false;

      // If logged out, we need to clean restart
      if (reason === 'LOGOUT') {
        logger.error('Session logged out. Please run cleanup script and restart.');
        logger.error('Run: .\\cleanup.bat (Windows) or rm -rf .wwebjs_auth (Mac/Linux)');
      }
    });

    this.client.on('message', async (message: any) => {
      // Ignore messages from self
      if (message.fromMe) {
        return;
      }

      logger.debug({ from: message.from, body: message.body }, 'Received incoming message');

      // Store message in queue for AI Engine to process
      const whatsappMessage: WhatsAppMessage = {
        id: message.id.id,
        from: message.from,
        to: message.to,
        body: message.body,
        timestamp: message.timestamp,
        fromMe: message.fromMe,
      };

      this.pendingMessages.push(whatsappMessage);
      logger.debug({ queueSize: this.pendingMessages.length }, 'Message added to queue');
    });
  }

  async initialize(): Promise<void> {
    logger.info('Initializing WhatsApp client...');
    await this.client.initialize();

    // Wait for client to be ready with timeout (90 seconds)
    const timeout = 90000; // 90 seconds to scan QR code
    const startTime = Date.now();

    while (!this.isReady) {
      if (Date.now() - startTime > timeout) {
        throw new Error('WhatsApp client initialization timeout. Please ensure you scan the QR code within 90 seconds.');
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    logger.info('WhatsApp client initialized and ready');
  }

  async sendMessage(phoneNumber: string, message: string): Promise<void> {
    if (!this.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    // Format phone number (remove special characters and add country code if needed)
    const chatId = phoneNumber.includes('@c.us')
      ? phoneNumber
      : `${phoneNumber.replace(/\D/g, '')}@c.us`;

    await this.client.sendMessage(chatId, message);
    logger.debug({ chatId, messageLength: message.length }, 'Message sent to WhatsApp');
  }

  async getMessages(phoneNumber: string, limit: number = 10): Promise<WhatsAppMessage[]> {
    if (!this.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    const chatId = phoneNumber.includes('@c.us')
      ? phoneNumber
      : `${phoneNumber.replace(/\D/g, '')}@c.us`;

    const chat = await this.client.getChatById(chatId);
    const messages = await chat.fetchMessages({ limit });

    return messages.map((msg: any) => ({
      id: msg.id.id,
      from: msg.from,
      to: msg.to,
      body: msg.body,
      timestamp: msg.timestamp,
      fromMe: msg.fromMe,
    }));
  }

  async getChats(limit: number = 20): Promise<WhatsAppChat[]> {
    if (!this.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    const chats = await this.client.getChats();
    const limitedChats = chats.slice(0, limit);

    return Promise.all(
      limitedChats.map(async (chat: any) => {
        const lastMessage = await chat.fetchMessages({ limit: 1 });
        return {
          id: chat.id._serialized,
          name: chat.name || 'Unknown',
          isGroup: chat.isGroup,
          unreadCount: chat.unreadCount,
          lastMessage: lastMessage.length > 0
            ? {
                body: lastMessage[0].body,
                timestamp: lastMessage[0].timestamp,
              }
            : undefined,
        };
      })
    );
  }

  async searchContacts(query: string): Promise<WhatsAppContact[]> {
    if (!this.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    const contacts = await this.client.getContacts();
    const filteredContacts = contacts.filter(
      (contact: any) =>
        contact.name?.toLowerCase().includes(query.toLowerCase()) ||
        contact.number?.includes(query)
    );

    return filteredContacts.map((contact: any) => ({
      id: contact.id._serialized,
      name: contact.name || contact.pushname || 'Unknown',
      number: contact.number,
      isMyContact: contact.isMyContact,
    }));
  }

  getPendingMessages(): WhatsAppMessage[] {
    // Get all pending messages and clear the queue
    const messages = [...this.pendingMessages];
    this.pendingMessages = [];
    logger.debug({ count: messages.length }, 'Retrieved pending messages');
    return messages;
  }

  async destroy(): Promise<void> {
    try {
      logger.info('Destroying WhatsApp client...');
      await this.client.destroy();
      this.isReady = false;
      logger.info('WhatsApp client destroyed successfully');
    } catch (error) {
      logger.error({ error }, 'Error destroying client, will force exit');
      this.isReady = false;
      // Force exit on Windows to avoid file lock issues
      if (process.platform === 'win32') {
        setTimeout(() => process.exit(0), 1000);
      }
    }
  }
}
