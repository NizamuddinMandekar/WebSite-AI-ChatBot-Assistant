import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageCircle, X, ChevronDown, Globe } from 'lucide-react';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const languages = {
    en: { name: 'English', flag: '🇺🇸' },
    hi: { name: 'हिन्दी', flag: '🇮🇳' },
    mr: { name: 'मराठी', flag: '🇮🇳' }
  };

  const translations = {
    en: {
      greeting: "Hi, I am WSSD AI-Assistant, Your Virtual Assistant.",
      helpText: "How can I help you today?",
      questionsTitle: "Questions you can ask me:",
      placeholder: "Ask your query here",
      send: "Send",
      poweredBy: "Powered by",
      questions: [
        "What government schemes are available for water supply?",
        "How can I register a water supply complaint?",
        "What is the Jal Jeevan Mission?",
        "How to track my grievance status?",
        "What documents are required for water connection?",
        "How does Maha Jal Samadhan system work?"
      ]
    },
    hi: {
      greeting: "नमस्ते, मैं WSSD AI-Assistant हूँ, आपका वर्चुअल असिस्टेंट।",
      helpText: "आज मैं आपकी कैसे मदद कर सकता हूँ?",
      questionsTitle: "आप मुझसे ये प्रश्न पूछ सकते हैं:",
      placeholder: "अपना प्रश्न यहाँ लिखें",
      send: "भेजें",
      poweredBy: "द्वारा संचालित",
      questions: [
        "पानी आपूर्ति के लिए कौन सी सरकारी योजनाएं उपलब्ध हैं?",
        "पानी आपूर्ति की शिकायत कैसे दर्ज करूं?",
        "जल जीवन मिशन क्या है?",
        "मैं अपनी शिकायत की स्थिति कैसे ट्रैक करूं?",
        "पानी कनेक्शन के लिए कौन से दस्तावेज चाहिए?",
        "महा जल समाधान सिस्टम कैसे काम करता है?"
      ]
    },
    mr: {
      greeting: "नमस्कार, मी WSSD AI-Assistant आहे, तुमचा व्हर्च्युअल असिस्टंट।",
      helpText: "आज मी तुमची कशी मदत करू शकतो?",
      questionsTitle: "तुम्ही मला हे प्रश्न विचारू शकता:",
      placeholder: "तुमचा प्रश्न इथे लिहा",
      send: "पाठवा",
      poweredBy: "द्वारे चालविले",
      questions: [
        "पाणी पुरवठ्यासाठी कोणत्या सरकारी योजना उपलब्ध आहेत?",
        "पाणी पुरवठ्याची तक्रार कशी नोंदवायची?",
        "जल जीवन मिशन काय आहे?",
        "माझ्या तक्रारीची स्थिती कशी ट्रॅक करावी?",
        "पाणी कनेक्शनसाठी कोणती कागदपत्रे लागतील?",
        "महा जल समाधान सिस्टम कसे काम करते?"
      ]
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: 1,
          text: translations[language].greeting,
          isBot: true,
          timestamp: new Date()
        },
        {
          id: 2,
          text: translations[language].helpText,
          isBot: true,
          timestamp: new Date()
        }
      ]);
    }
  }, [isOpen, language]);

  const sendMessage = async (messageText = inputValue) => {
    if (!messageText.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: messageText,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/query/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input_text: messageText,
          model: "llama3.2:3b-instruct-q4_0",
          enhanced_mode: true,
          session_id: `session_${Date.now()}`,
          language: language
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      const botMessage = {
        id: Date.now() + 1,
        text: data.reply || "Sorry, I couldn't process your request.",
        isBot: true,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: language === 'hi' 
          ? "माफ करें, तकनीकी समस्या के कारण जवाब नहीं दे सका। कृपया बाद में पुनः प्रयास करें।"
          : language === 'mr'
          ? "माफ करा, तांत्रिक समस्येमुळे उत्तर देऊ शकलो नाही. कृपया नंतर पुन्हा प्रयत्न करा."
          : "Sorry, I'm having technical difficulties. Please try again later.",
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuestionClick = (question) => {
    sendMessage(question);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110"
        >
          {isOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <MessageCircle className="h-6 w-6" />
          )}
        </button>
        
        {!isOpen && (
          <div className="absolute bottom-16 right-0 bg-white p-2 rounded-lg shadow-lg min-w-48 border">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">WSSD AI-Assistant</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800">
                  {translations[language].greeting}
                </p>
                <p className="text-xs text-gray-600">
                  {translations[language].helpText}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col z-50">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-orange-300 rounded-full flex items-center justify-center">
                  <span className="text-orange-800 text-sm font-bold">WSSD AI-Assistant</span>
                </div>
                <div>
                  <h3 className="text-white font-semibold">WSSD AI-Assistant</h3>
                  <p className="text-orange-100 text-xs">A Virtual Assistant</p>
                </div>
              </div>
              
              {/* Language Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsLanguageDropdownOpen(!isLanguageDropdownOpen)}
                  className="flex items-center space-x-1 bg-orange-400 hover:bg-orange-300 px-3 py-1 rounded-md text-white text-sm transition-colors"
                >
                  <Globe className="h-4 w-4" />
                  <span>{languages[language].name}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
                
                {isLanguageDropdownOpen && (
                  <div className="absolute top-full right-0 mt-1 bg-white rounded-md shadow-lg border min-w-32 z-10">
                    {Object.entries(languages).map(([code, lang]) => (
                      <button
                        key={code}
                        onClick={() => {
                          setLanguage(code);
                          setIsLanguageDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 first:rounded-t-md last:rounded-b-md"
                      >
                        <span className="mr-2">{lang.flag}</span>
                        {lang.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-2xl ${
                    message.isBot
                      ? 'bg-gray-100 text-gray-800'
                      : 'bg-blue-500 text-white'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                  <p className={`text-xs mt-1 ${
                    message.isBot ? 'text-gray-500' : 'text-blue-100'
                  }`}>
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            ))}

            {/* Quick Questions */}
            {messages.length <= 2 && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="text-blue-600 font-medium text-sm mb-3">
                  {translations[language].questionsTitle}
                </h4>
                <div className="space-y-2">
                  {translations[language].questions.slice(0, 3).map((question, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuestionClick(question)}
                      className="w-full text-left text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-100 p-2 rounded-md transition-colors"
                    >
                      ◦ {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-2xl">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Action Buttons */}
          <div className="px-4 pb-2">
            <div className="flex space-x-2">
              <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs transition-colors">
                Book Demo
              </button>
              <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs transition-colors">
                About Maha Jal
              </button>
              <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs transition-colors">
                Services
              </button>
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={translations[language].placeholder}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                disabled={isLoading}
              />
              <button
                onClick={() => sendMessage()}
                disabled={isLoading || !inputValue.trim()}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white p-2 rounded-lg transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            
            {/* Footer */}
            <div className="flex items-center justify-center mt-3 space-x-2">
              <span className="text-xs text-gray-500">{translations[language].poweredBy}</span>
              <div className="flex items-center space-x-1">
                <span className="text-xs font-medium text-orange-600">Maha Jal Samadhan</span>
                <span className="text-xs text-gray-500">|</span>
                <span className="text-xs font-medium text-blue-600">WSSD Maharashtra</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;