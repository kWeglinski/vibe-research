"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createContextManager = exports.ContextManager = void 0;
class ContextManager {
    context;
    constructor(config) {
        this.context = {
            ...config,
            currentUsage: 0,
            messages: []
        };
    }
    addMessage(role, content) {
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
    trimMessages() {
        while (this.context.currentUsage > this.context.maxTokens * 0.9) {
            const removedMessage = this.context.messages.shift();
            if (removedMessage) {
                // Estimate tokens for the removed message
                const estimatedTokens = Math.ceil(removedMessage.content.length / 4);
                this.context.currentUsage -= estimatedTokens;
            }
            else {
                break; // No more messages to remove
            }
        }
    }
    getCurrentContext() {
        return this.context.messages
            .map(msg => `${msg.role.toUpperCase()}: ${msg.content}`)
            .join('\n\n');
    }
    getCurrentUsage() {
        return this.context.currentUsage;
    }
    getMaxTokens() {
        return this.context.maxTokens;
    }
    clearContext() {
        this.context.messages = [];
        this.context.currentUsage = 0;
    }
    getContextMessages() {
        return [...this.context.messages];
    }
}
exports.ContextManager = ContextManager;
const createContextManager = (maxTokens) => new ContextManager({ maxTokens });
exports.createContextManager = createContextManager;
//# sourceMappingURL=context.js.map