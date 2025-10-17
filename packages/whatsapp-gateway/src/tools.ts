/**
 * MCP Tool Definitions for WhatsApp
 */

export const sendMessageTool = {
  name: 'send_message',
  description: 'Send a WhatsApp message to a contact or group',
  inputSchema: {
    type: 'object',
    properties: {
      phoneNumber: {
        type: 'string',
        description: 'Phone number in international format (e.g., 628123456789) or chat ID',
      },
      message: {
        type: 'string',
        description: 'Message text to send',
      },
    },
    required: ['phoneNumber', 'message'],
  },
};

export const getMessagesTool = {
  name: 'get_messages',
  description: 'Get recent messages from a chat',
  inputSchema: {
    type: 'object',
    properties: {
      phoneNumber: {
        type: 'string',
        description: 'Phone number in international format or chat ID',
      },
      limit: {
        type: 'number',
        description: 'Number of messages to retrieve (default: 10)',
        default: 10,
      },
    },
    required: ['phoneNumber'],
  },
};

export const getChatsTool = {
  name: 'get_chats',
  description: 'Get list of recent chats',
  inputSchema: {
    type: 'object',
    properties: {
      limit: {
        type: 'number',
        description: 'Number of chats to retrieve (default: 20)',
        default: 20,
      },
    },
  },
};

export const searchContactsTool = {
  name: 'search_contacts',
  description: 'Search for contacts by name or phone number',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Search query (name or phone number)',
      },
    },
    required: ['query'],
  },
};

export const getPendingMessagesTool = {
  name: 'get_pending_messages',
  description: 'Get pending incoming messages that need to be processed and replied to. This retrieves and clears the queue.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
};
