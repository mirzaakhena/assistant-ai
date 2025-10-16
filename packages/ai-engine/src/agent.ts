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
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type LLMProvider = 'ollama' | 'openai' | 'anthropic';

export class AgentOrchestrator {
  private mcpClient: MultiServerMCPClient | null = null;
  private agent: any = null;
  private llm: BaseChatModel | null = null;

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
    logger.info('Connection timeout: 60 seconds. Please wait...');

    // Get tools from MCP servers
    let tools;
    try {
      tools = await this.mcpClient.getTools();
      logger.info({ toolCount: tools.length }, 'MCP tools loaded');
    } catch (error) {
      logger.error({ error }, 'Failed to get MCP tools');
      logger.error('Possible issues:');
      logger.error('1. WhatsApp gateway already running (stop it first)');
      logger.error('2. WhatsApp QR code timeout (scan within 60 seconds)');
      logger.error('3. Chrome/Chromium not installed');
      throw error;
    }

    logger.info('Creating ReAct agent...');

    // Create LangGraph ReAct agent
    this.agent = createReactAgent({
      llm: this.llm,
      tools,
      messageModifier: SYSTEM_PROMPT,
    });

    logger.info('Agent orchestrator initialized');
  }

  async processMessage(message: string): Promise<string> {
    if (!this.agent) {
      throw new Error('Agent not initialized');
    }

    logger.info({ message }, 'Processing message');

    try {
      const response = await this.agent.invoke({
        messages: [new HumanMessage(message)],
      });

      const lastMessage = response.messages[response.messages.length - 1];
      const responseText = lastMessage.content;

      logger.info({ response: responseText }, 'Message processed');
      return responseText;

    } catch (error) {
      logger.error({ error }, 'Error processing message');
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

  async shutdown() {
    logger.info('Shutting down agent orchestrator...');

    if (this.mcpClient) {
      // MCP client cleanup if needed
      this.mcpClient = null;
    }

    this.agent = null;
    this.llm = null;

    logger.info('Agent orchestrator shut down');
  }
}
