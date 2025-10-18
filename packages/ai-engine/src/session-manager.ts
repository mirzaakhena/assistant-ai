/**
 * Session Manager
 * Manages conversation sessions with message history for each chat
 */

import { BaseMessage, HumanMessage, AIMessage } from '@langchain/core/messages';
import { logger } from './logger.js';

export interface ChatSession {
  chatId: string;
  messages: BaseMessage[];
  lastActivity: Date;
  metadata: {
    userName?: string;
    startTime: Date;
    messageCount: number;
  };
}

export interface SessionConfig {
  historyLimit: number;        // Max messages to keep (default: 50)
  timeoutMinutes: number;       // Session timeout (default: 60)
}

export class SessionManager {
  private sessions: Map<string, ChatSession> = new Map();
  private config: SessionConfig;

  constructor(config?: Partial<SessionConfig>) {
    // Load from env or use defaults
    this.config = {
      historyLimit: config?.historyLimit ?? parseInt(process.env.SESSION_HISTORY_LIMIT || '50'),
      timeoutMinutes: config?.timeoutMinutes ?? parseInt(process.env.SESSION_TIMEOUT_MINUTES || '60'),
    };

    logger.info({ config: this.config }, 'SessionManager initialized');
  }

  /**
   * Get existing session or create new one
   */
  getOrCreateSession(chatId: string, userName?: string): ChatSession {
    let session = this.sessions.get(chatId);

    if (!session) {
      logger.info({ chatId, userName }, 'Creating new session');
      session = {
        chatId,
        messages: [],
        lastActivity: new Date(),
        metadata: {
          userName,
          startTime: new Date(),
          messageCount: 0,
        },
      };
      this.sessions.set(chatId, session);
    } else {
      // Update last activity
      session.lastActivity = new Date();

      // Lazy cleanup: check if session expired
      if (this.isSessionExpired(session)) {
        logger.info({ chatId }, 'Session expired, creating new session');
        session = {
          chatId,
          messages: [],
          lastActivity: new Date(),
          metadata: {
            userName,
            startTime: new Date(),
            messageCount: 0,
          },
        };
        this.sessions.set(chatId, session);
      }
    }

    return session;
  }

  /**
   * Add user message to session
   */
  addUserMessage(chatId: string, message: string): void {
    const session = this.getOrCreateSession(chatId);

    session.messages.push(new HumanMessage(message));
    session.metadata.messageCount++;
    session.lastActivity = new Date();

    // Trim history if exceeds limit
    this.trimSessionHistory(session);

    logger.debug({ chatId, messageCount: session.messages.length }, 'User message added');
  }

  /**
   * Add AI response to session
   */
  addAIMessage(chatId: string, message: string): void {
    const session = this.sessions.get(chatId);
    if (!session) {
      logger.warn({ chatId }, 'Attempted to add AI message to non-existent session');
      return;
    }

    session.messages.push(new AIMessage(message));
    session.metadata.messageCount++;
    session.lastActivity = new Date();

    // Trim history if exceeds limit
    this.trimSessionHistory(session);

    logger.debug({ chatId, messageCount: session.messages.length }, 'AI message added');
  }

  /**
   * Get all messages from a session
   */
  getMessages(chatId: string): BaseMessage[] {
    const session = this.sessions.get(chatId);
    return session ? [...session.messages] : [];
  }

  /**
   * Clear specific session
   */
  clearSession(chatId: string): void {
    const deleted = this.sessions.delete(chatId);
    if (deleted) {
      logger.info({ chatId }, 'Session cleared');
    }
  }

  /**
   * Clear all sessions
   */
  clearAllSessions(): void {
    const count = this.sessions.size;
    this.sessions.clear();
    logger.info({ count }, 'All sessions cleared');
  }

  /**
   * Get session info for monitoring
   */
  getSessionInfo(chatId: string): ChatSession | null {
    return this.sessions.get(chatId) || null;
  }

  /**
   * Get all active sessions
   */
  getAllSessions(): ChatSession[] {
    return Array.from(this.sessions.values());
  }

  /**
   * Cleanup inactive sessions (lazy approach)
   * Called when checking if session expired
   */
  cleanupInactiveSessions(): number {
    const now = new Date();
    let cleaned = 0;

    for (const [chatId, session] of this.sessions.entries()) {
      if (this.isSessionExpired(session, now)) {
        this.sessions.delete(chatId);
        cleaned++;
        logger.info({ chatId, lastActivity: session.lastActivity }, 'Session expired and cleaned');
      }
    }

    if (cleaned > 0) {
      logger.info({ cleaned, remaining: this.sessions.size }, 'Inactive sessions cleaned up');
    }

    return cleaned;
  }

  /**
   * Check if session is expired
   */
  private isSessionExpired(session: ChatSession, now: Date = new Date()): boolean {
    const timeoutMs = this.config.timeoutMinutes * 60 * 1000;
    const inactiveMs = now.getTime() - session.lastActivity.getTime();
    return inactiveMs > timeoutMs;
  }

  /**
   * Trim session history to stay within limit
   */
  private trimSessionHistory(session: ChatSession): void {
    if (session.messages.length > this.config.historyLimit) {
      // Remove oldest messages (keep last N messages)
      const toRemove = session.messages.length - this.config.historyLimit;
      session.messages.splice(0, toRemove);

      logger.debug(
        { chatId: session.chatId, removed: toRemove, remaining: session.messages.length },
        'Session history trimmed'
      );
    }
  }

  /**
   * Get statistics about all sessions
   */
  getStatistics() {
    const sessions = Array.from(this.sessions.values());
    return {
      totalSessions: sessions.length,
      totalMessages: sessions.reduce((sum, s) => sum + s.messages.length, 0),
      oldestSession: sessions.reduce((oldest, s) =>
        !oldest || s.metadata.startTime < oldest.metadata.startTime ? s : oldest
      , null as ChatSession | null),
      config: this.config,
    };
  }
}
