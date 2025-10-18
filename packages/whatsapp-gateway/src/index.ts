#!/usr/bin/env node

/**
 * WhatsApp MCP Server
 * Provides MCP tools for interacting with WhatsApp
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { WhatsAppClient } from './whatsapp.js';
import { logger } from './logger.js';
import {
  sendMessageTool,
  getMessagesTool,
  getChatsTool,
  searchContactsTool,
  getPendingMessagesTool
} from './tools.js';

// Initialize WhatsApp client
const whatsappClient = new WhatsAppClient();

// Initialize MCP server
const server = new Server(
  {
    name: 'whatsapp-mcp-server',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register tool list handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      sendMessageTool,
      getMessagesTool,
      getChatsTool,
      searchContactsTool,
      getPendingMessagesTool,
    ],
  };
});

// Register tool call handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'send_message': {
        const { phoneNumber, message } = args as {
          phoneNumber: string;
          message: string;
        };
        await whatsappClient.sendMessage(phoneNumber, message);
        return {
          content: [
            {
              type: 'text',
              text: `Message sent successfully to ${phoneNumber}`,
            },
          ],
        };
      }

      case 'get_messages': {
        const { phoneNumber, limit = 10 } = args as {
          phoneNumber: string;
          limit?: number;
        };
        const messages = await whatsappClient.getMessages(phoneNumber, limit);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(messages, null, 2),
            },
          ],
        };
      }

      case 'get_chats': {
        const { limit = 20 } = args as { limit?: number };
        const chats = await whatsappClient.getChats(limit);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(chats, null, 2),
            },
          ],
        };
      }

      case 'search_contacts': {
        const { query } = args as { query: string };
        const contacts = await whatsappClient.searchContacts(query);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(contacts, null, 2),
            },
          ],
        };
      }

      case 'get_pending_messages': {
        const messages = whatsappClient.getPendingMessages();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(messages, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error({ error: errorMessage, tool: name }, 'Tool execution failed');
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start server
async function main() {
  logger.info('Starting WhatsApp MCP Server...');

  // Initialize WhatsApp client
  await whatsappClient.initialize();

  const transport = new StdioServerTransport();
  await server.connect(transport);

  logger.info('WhatsApp MCP Server started successfully');
}

main().catch((error) => {
  // Better error logging - extract useful information
  const errorInfo = {
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    name: error instanceof Error ? error.name : undefined,
  };

  logger.error(errorInfo, 'Fatal error starting server');
  console.error('Full error details:', error);
  process.exit(1);
});
