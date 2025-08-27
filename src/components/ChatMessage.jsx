import React from 'react';

const ChatMessage = ({ message, onQuestionClick }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className={`flex ${message.isBot ? 'justify-start' : 'justify-end'} message-animation`}>
      <div
        className={`max-w-[80%] p-3 rounded-2xl ${
          message.isBot
            ? 'bg-gray-100 text-gray-800'
            : 'bg-blue-500 text-white'
        }`}
      >
        {message.isBot && message.avatar && (
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">WSSD AI-Assistant</span>
            </div>
          </div>
        )}
        
        <div className="prose prose-sm">
          {message.html ? (
            <div dangerouslySetInnerHTML={{ __html: message.text }} />
          ) : (
            <p className="text-sm whitespace-pre-wrap">{message.text}</p>
          )}
        </div>
        
        {message.suggestions && (
          <div className="mt-3 space-y-1">
            {message.suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => onQuestionClick(suggestion)}
                className="block w-full text-left text-xs text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded-md transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
        
        <p className={`text-xs mt-2 ${
          message.isBot ? 'text-gray-500' : 'text-blue-100'
        }`}>
          {formatTime(message.timestamp)}
          {message.error && (
            <span className="ml-2 text-red-500">⚠ Failed to send</span>
          )}
        </p>
      </div>
    </div>
  );
};

export default ChatMessage;
