import { useState, useRef, useEffect } from 'react';
import { useSSE } from '../../hooks/useSSE';
import ChatMessage from './ChatMessage';
import PromptInput from './PromptInput';
import QuickActionChips from './QuickActionChips';
import FormatDropdown from './FormatDropdown';

export default function GeneratorChat() {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [scriptType, setScriptType] = useState('short-form');
  const [quickAction, setQuickAction] = useState(null);
  const { isStreaming, streamedText, error, startStream, stopStream } = useSSE();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamedText]);

  async function handleSend(text) {
    const userMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);

    const body = {
      message: text,
      conversationId,
      scriptType,
      quickAction,
    };

    const newConvId = await startStream('/api/ai/generate', body);
    if (newConvId) {
      setConversationId(newConvId);
    }
  }

  // When streaming ends, add the assistant message to the list
  useEffect(() => {
    if (!isStreaming && streamedText) {
      setMessages((prev) => [...prev, { role: 'assistant', content: streamedText }]);
    }
  }, [isStreaming]);

  function handleNewChat() {
    setMessages([]);
    setConversationId(null);
    setQuickAction(null);
    stopStream();
  }

  return (
    <div className="flex flex-col h-full">
      {/* Controls */}
      <div className="px-4 pt-4 pb-2 space-y-3">
        <div className="flex items-center justify-between">
          <FormatDropdown value={scriptType} onChange={setScriptType} disabled={isStreaming} />
          {messages.length > 0 && (
            <button
              onClick={handleNewChat}
              className="text-sm text-primary-500 font-medium hover:underline"
            >
              New Chat
            </button>
          )}
        </div>
        <QuickActionChips active={quickAction} onSelect={setQuickAction} disabled={isStreaming} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 space-y-4 pb-4">
        {messages.length === 0 && !isStreaming && (
          <div className="flex flex-col items-center justify-center pt-20 text-center">
            <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-text-primary mb-1">
              What video are you making?
            </h2>
            <p className="text-text-secondary text-sm max-w-xs">
              Describe your video idea and I'll write a scroll-stopping script with a hook, body, and CTA.
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <ChatMessage key={i} role={msg.role} content={msg.content} />
        ))}

        {isStreaming && streamedText && (
          <ChatMessage role="assistant" content={streamedText} isStreaming />
        )}

        {error && (
          <div className="bg-accent-50 text-accent-600 text-sm px-4 py-2 rounded-input text-center">
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 bg-white border-t border-gray-100">
        <PromptInput onSend={handleSend} disabled={isStreaming} />
      </div>
    </div>
  );
}
