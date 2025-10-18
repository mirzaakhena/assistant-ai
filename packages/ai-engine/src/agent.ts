/**
 * Agent Orchestrator
 * Manages LangGraph agent with MCP integration
 */

import { ChatAnthropic } from '@langchain/anthropic';
import { ChatOpenAI } from '@langchain/openai';
import { ChatOllama } from '@langchain/ollama';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { MultiServerMCPClient } from '@langchain/mcp-adapters';
import { BaseMessage, HumanMessage } from '@langchain/core/messages';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { logger } from './logger.js';
import { SYSTEM_PROMPT } from './prompts.js';
import { SessionManager } from './session-manager.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type LLMProvider = 'ollama' | 'openai' | 'anthropic';

export class AgentOrchestrator {
  private mcpClient: MultiServerMCPClient | null = null;
  private agent: any = null;
  private llm: BaseChatModel | null = null;
  private sessionManager: SessionManager | null = null;
  private tools: any[] = [];
  private messageLoopActive: boolean = false;
  private messageLoopInterval: NodeJS.Timeout | null = null;

  async initialize() {
    logger.info('Initializing MCP Client...');

    // Path to WhatsApp MCP server
    const whatsappServerPath = path.resolve(
      __dirname,
      '../../whatsapp-gateway/dist/index.js'
    );

    logger.info({ whatsappServerPath }, 'WhatsApp MCP server path');

    // Initialize MCP Client with WhatsApp server
    this.mcpClient = new MultiServerMCPClient({
      mcpServers: {
        whatsapp: {
          command: 'node',
          args: [whatsappServerPath],
          transport: 'stdio',
        },
        // Future MCP servers will be added here:
        // todolist: { ... },
        // reminder: { ... },
        // accounting: { ... },
      },
    });

    logger.info('MCP Client created, initializing LLM...');

    // Determine which LLM provider to use
    const llmProvider = (process.env.LLM_PROVIDER || 'ollama').toLowerCase() as LLMProvider;

    if (llmProvider === 'ollama') {
      // Initialize Ollama (Default - Offline AI)
      logger.info('Using Ollama as LLM provider (offline)');
      this.llm = new ChatOllama({
        model: process.env.OLLAMA_MODEL || 'qwen3:14b',
        baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
        temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
      });
    } else if (llmProvider === 'openai') {
      // Initialize OpenAI (Alternative - Requires API Key)
      logger.info('Using OpenAI as LLM provider');
      this.llm = new ChatOpenAI({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        apiKey: process.env.OPENAI_API_KEY,
        temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
      });
    } else if (llmProvider === 'anthropic') {
      // Initialize Anthropic Claude (Alternative - Requires API Key)
      logger.info('Using Anthropic Claude as LLM provider');
      this.llm = new ChatAnthropic({
        model: process.env.ANTHROPIC_MODEL || 'claude-3-7-sonnet-20250219',
        apiKey: process.env.ANTHROPIC_API_KEY,
        temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
      });
    } else {
      throw new Error(`Unsupported LLM provider: ${llmProvider}`);
    }

    logger.info({ provider: llmProvider }, 'LLM initialized');

    logger.info('Getting MCP tools...');
    logger.info('Note: This will spawn WhatsApp MCP server. QR code will appear if not authenticated.');
    logger.info('Connection timeout: 90 seconds. Please scan QR code if prompted...');

    // Get tools from MCP servers
    try {
      this.tools = await this.mcpClient.getTools();
      logger.info({ toolCount: this.tools.length }, 'MCP tools loaded');
    } catch (error) {
      logger.error({ error }, 'Failed to get MCP tools');
      logger.error('Possible issues:');
      logger.error('1. WhatsApp gateway already running - check: ps aux | grep whatsapp-gateway');
      logger.error('2. WhatsApp QR code timeout (scan within 90 seconds)');
      logger.error('3. Chrome/Chromium not installed');
      logger.error('4. Corrupted session - from project root run: rm -rf packages/whatsapp-gateway/.wwebjs_auth');
      throw error;
    }

    logger.info('Creating ReAct agent...');

    // Create LangGraph ReAct agent
    this.agent = createReactAgent({
      llm: this.llm,
      tools: this.tools,
      messageModifier: SYSTEM_PROMPT,
    });

    // Initialize Session Manager
    logger.info('Initializing Session Manager...');
    this.sessionManager = new SessionManager();

    logger.info('Agent orchestrator initialized');
  }

  async processMessage(message: string, chatId?: string): Promise<string> {
    if (!this.agent) {
      throw new Error('Agent not initialized');
    }
    if (!this.sessionManager) {
      throw new Error('Session manager not initialized');
    }

    logger.debug({ messageLength: message.length, chatId }, 'Processing message with AI');

    try {
      // Get or create session for this chat
      let messagesToSend: BaseMessage[];

      if (chatId) {
        // Add user message to session
        this.sessionManager.addUserMessage(chatId, message);

        // Get full conversation history
        const sessionMessages = this.sessionManager.getMessages(chatId);
        messagesToSend = sessionMessages;

        logger.debug({ chatId, historyLength: sessionMessages.length }, 'Using session history');
      } else {
        // No chatId provided - stateless mode (for testing)
        messagesToSend = [new HumanMessage(message)];
      }

      const response = await this.agent.invoke({
        messages: messagesToSend,
      });

      const lastMessage = response.messages[response.messages.length - 1];
      const responseText = lastMessage.content;

      // Save AI response to session
      if (chatId) {
        this.sessionManager.addAIMessage(chatId, responseText);
      }

      logger.debug({ responseLength: responseText.length, chatId }, 'AI response generated');
      return responseText;

    } catch (error) {
      logger.error({ error, chatId }, 'Error processing message');
      throw error;
    }
  }

  async streamMessage(message: string): Promise<AsyncGenerator<string>> {
    if (!this.agent) {
      throw new Error('Agent not initialized');
    }

    logger.info({ message }, 'Streaming message');

    const stream = await this.agent.stream({
      messages: [new HumanMessage(message)],
    });

    return this.generateResponse(stream);
  }

  private async *generateResponse(stream: any): AsyncGenerator<string> {
    for await (const chunk of stream) {
      if (chunk.messages && chunk.messages.length > 0) {
        const lastMessage = chunk.messages[chunk.messages.length - 1];
        if (lastMessage.content) {
          yield lastMessage.content;
        }
      }
    }
  }

  async getPendingMessages(): Promise<any[]> {
    if (!this.tools || this.tools.length === 0) {
      throw new Error('Tools not initialized');
    }

    try {
      // Find the get_pending_messages tool
      const getPendingMessagesTool = this.tools.find((tool: any) => tool.name === 'get_pending_messages');
      if (!getPendingMessagesTool) {
        throw new Error('get_pending_messages tool not found');
      }

      // Call the tool directly (no need to invoke the AI agent)
      const result = await getPendingMessagesTool.invoke({});

      // Parse the result - it could be a string or an object
      let messages: any;
      if (typeof result === 'string') {
        try {
          messages = JSON.parse(result);
        } catch {
          logger.warn({ result }, 'Failed to parse pending messages result');
          return [];
        }
      } else if (result && typeof result === 'object') {
        // If it's already an object, use it directly
        messages = result;
      } else {
        logger.warn({ result }, 'Unexpected result type from get_pending_messages');
        return [];
      }

      return Array.isArray(messages) ? messages : [];
    } catch (error) {
      logger.error({ error }, 'Error getting pending messages');
      return [];
    }
  }

  async handleIncomingMessage(message: any): Promise<void> {
    try {
      logger.info({
        from: message.from,
        preview: message.body.substring(0, 50) + (message.body.length > 50 ? '...' : '')
      }, 'Processing incoming message');

      // Process message with AI (with session context)
      const userMessage = message.body;
      const chatId = message.from; // Use WhatsApp chat ID as session ID
      const response = await this.processMessage(userMessage, chatId);

      // Find and invoke send_message tool directly
      const sendMessageTool = this.tools.find((tool: any) => tool.name === 'send_message');
      if (!sendMessageTool) {
        throw new Error('send_message tool not found');
      }

      // Call send_message tool directly
      await sendMessageTool.invoke({
        phoneNumber: message.from,
        message: response,
      });

      logger.info({
        from: message.from,
        responseLength: response.length
      }, 'Reply sent successfully');

    } catch (error) {
      logger.error({ error, from: message.from }, 'Error handling incoming message');
    }
  }

  startMessageLoop(intervalMs: number = 3000): void {
    if (this.messageLoopActive) {
      logger.warn('Message loop already active');
      return;
    }

    logger.info({ intervalMs }, 'Starting message loop');
    this.messageLoopActive = true;

    this.messageLoopInterval = setInterval(async () => {
      try {
        const messages = await this.getPendingMessages();

        if (messages.length > 0) {
          logger.info({ count: messages.length }, 'Processing pending messages');

          for (const message of messages) {
            await this.handleIncomingMessage(message);
          }
        }
      } catch (error) {
        logger.error({ error }, 'Error in message loop');
      }
    }, intervalMs);

    logger.info('Message loop started');
  }

  stopMessageLoop(): void {
    if (!this.messageLoopActive) {
      return;
    }

    logger.info('Stopping message loop');
    this.messageLoopActive = false;

    if (this.messageLoopInterval) {
      clearInterval(this.messageLoopInterval);
      this.messageLoopInterval = null;
    }

    logger.info('Message loop stopped');
  }

  async shutdown() {
    logger.info('Shutting down agent orchestrator...');

    // Stop message loop first
    this.stopMessageLoop();

    // Log session statistics before shutdown
    if (this.sessionManager) {
      const stats = this.sessionManager.getStatistics();
      logger.info({ stats }, 'Session statistics at shutdown');
      this.sessionManager.clearAllSessions();
      this.sessionManager = null;
    }

    if (this.mcpClient) {
      // MCP client cleanup if needed
      this.mcpClient = null;
    }

    this.agent = null;
    this.llm = null;

    logger.info('Agent orchestrator shut down');
  }

  /**
   * Get session manager for advanced operations
   */
  getSessionManager(): SessionManager | null {
    return this.sessionManager;
  }
}
