import React, { useState, useEffect, useRef } from "react";
import { 
  PaperAirplaneIcon, 
  SparklesIcon, 
  ChatBubbleLeftRightIcon,
  LightBulbIcon,
  CommandLineIcon
} from '@heroicons/react/24/outline';

const suggestedCommands = [
  "Add a welcome node",
  "Add a question node", 
  "Add an end node",
  "Save the flow",
  "Animate the flow",
  "Summarize this flow",
  "Delete selected nodes",
  "Undo last action"
];

export default function AiAssistant({ onCommand, aiResponse, clearResponse }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "👋 Hi! I'm your AI assistant. Try saying 'Add a welcome node' or click a suggestion below!",
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle AI responses
  useEffect(() => {
    if (aiResponse) {
      setMessages(prev => [...prev, {
        role: "assistant",
        text: aiResponse,
        timestamp: new Date().toISOString()
      }]);
      
      if (clearResponse) {
        clearResponse();
      }
    }
  }, [aiResponse, clearResponse]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      role: "user",
      text: input.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setShowSuggestions(false);
    
    const command = input.trim().toLowerCase();
    const isSimpleCommand = 
      command.includes('add') ||
      command.includes('delete') ||
      command.includes('remove') ||
      command.includes('save') ||
      command.includes('load') ||
      command.includes('animate') ||
      command.includes('play') ||
      command.includes('undo') ||
      command.includes('redo') ||
      command.includes('summary') ||
      command.includes('summarize');

    if (isSimpleCommand) {
      if (onCommand) {
        onCommand(input.trim());
      }
      setInput("");
    } else {
      setIsTyping(true);
      if (onCommand) {
        onCommand(input.trim());
      }
      setInput("");
      
      setTimeout(() => {
        setIsTyping(false);
      }, 500);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInput(suggestion);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <div className="w-full lg:w-1/3 h-1/2 lg:h-full bg-gradient-to-b from-gray-50 to-white border-t lg:border-t-0 lg:border-l border-gray-200 flex flex-col shadow-lg">
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <SparklesIcon className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800">AI Assistant</h2>
            <p className="text-sm text-gray-500">Flow Builder</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-800 border'
              }`}
            >
              <div className="flex items-start gap-2">
                {msg.role === 'assistant' && (
                  <ChatBubbleLeftRightIcon className="w-4 h-4 mt-0.5 text-blue-500 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                  <p className={`text-xs mt-1 ${
                    msg.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {formatTimestamp(msg.timestamp)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 border rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-xs text-gray-500">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {showSuggestions && messages.length <= 1 && (
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 mb-3">
            <LightBulbIcon className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium text-gray-700">Try these commands:</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {suggestedCommands.slice(0, 4).map((suggestion, i) => (
              <button
                key={i}
                onClick={() => handleSuggestionClick(suggestion)}
                className="text-left text-sm p-3 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <CommandLineIcon className="w-4 h-4 text-blue-500 group-hover:text-blue-600" />
                  <span className="text-gray-700 group-hover:text-gray-800">{suggestion}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a command... (e.g., 'Add a welcome node')"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900"
              disabled={isTyping}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <kbd className="px-2 py-1 text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-300 rounded">
                ⏎
              </kbd>
            </div>
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-colors flex items-center justify-center"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </div>
        
        <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
          <span>Press Enter to send</span>
          <span>{input.length}/200</span>
        </div>
      </div>
    </div>
  );
}
