import { ContextWindow } from '../types';
export declare class ContextManager {
    private context;
    constructor(config: Omit<ContextWindow, 'currentUsage' | 'messages'>);
    addMessage(role: 'user' | 'assistant' | 'system', content: string): void;
    private trimMessages;
    getCurrentContext(): string;
    getCurrentUsage(): number;
    getMaxTokens(): number;
    clearContext(): void;
    getContextMessages(): {
        role: "user" | "assistant" | "system";
        content: string;
        timestamp: Date;
    }[];
}
export declare const createContextManager: (maxTokens: number) => ContextManager;
