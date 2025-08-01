

import { ContextWindow } from '../types';

export class ContextManager {
  private context: ContextWindow;

  constructor(config: Omit<ContextWindow, 'currentUsage' | 'messages'>) {
    this.context = {
      ...config,
      currentUsage: 0,
      messages: []
    };
  }

  addMessage(role: 'user' | 'assistant' | 'system', content: string): void {
    const message = {
      role,
      content,
      timestamp: new Date()
    };

    this.context.messages.push(message);
    
    // Estimate token usage (rough approximation: 1 token ≈ 4 characters)
    const estimatedTokens = Math.ceil(content.length / 4);
    this.context.currentUsage += estimatedTokens;
    
    // Trim messages if we exceed the context window
    this.trimMessages();
  }

  private trimMessages(): void {
    while (this.context.currentUsage > this.context.maxTokens * 0.9) {
      const removedMessage = this.context.messages.shift();
      if (removedMessage) {
        // Estimate tokens for the removed message
        const estimatedTokens = Math.ceil(removedMessage.content.length / 4);
        this.context.currentUsage -= estimatedTokens;
      } else {
        break; // No more messages to remove
      }
    }
  }

  getCurrentContext(): string {
    return this.context.messages
      .map(msg => `${msg.role.toUpperCase()}: ${msg.content}`)
      .join('\n\n');
  }

  getCurrentUsage(): number {
    return this.context.currentUsage;
  }

  getMaxTokens(): number {
    return this.context.maxTokens;
  }

  clearContext(): void {
    this.context.messages = [];
    this.context.currentUsage = 0;
  }

  getContextMessages() {
    return [...this.context.messages];
  }
}

export const createContextManager = (maxTokens: number) =>
  new ContextManager({ maxTokens });

