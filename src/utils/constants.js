export const SUPPORTED_LANGUAGES = {
  en: { name: 'English', flag: '🇺🇸', code: 'en' },
  hi: { name: 'हिन्दी', flag: '🇮🇳', code: 'hi' },
  mr: { name: 'मराठी', flag: '🇮🇳', code: 'mr' }
};

export const DEFAULT_QUESTIONS = {
  en: [
    "What government schemes are available for water supply?",
    "How can I register a water supply complaint?",
    "What is the Jal Jeevan Mission?",
    "How to track my grievance status?",
    "What documents are required for water connection?",
    "How does Maha Jal Samadhan system work?"
  ],
  hi: [
    "पानी आपूर्ति के लिए कौन सी सरकारी योजनाएं उपलब्ध हैं?",
    "पानी आपूर्ति की शिकायत कैसे दर्ज करूं?",
    "जल जीवन मिशन क्या है?",
    "मैं अपनी शिकायत की स्थिति कैसे ट्रैक करूं?",
    "पानी कनेक्शन के लिए कौन से दस्तावेज चाहिए?",
    "महा जल समाधान सिस्टम कैसे काम करता है?"
  ],
  mr: [
    "पाणी पुरवठ्यासाठी कोणत्या सरकारी योजना उपलब्ध आहेत?",
    "पाणी पुरवठ्याची तक्रार कशी नोंदवायची?",
    "जल जीवन मिशन काय आहे?",
    "माझ्या तक्रारीची स्थिती कशी ट्रॅक करावी?",
    "पाणी कनेक्शनसाठी कोणती कागदपत्रे लागतील?",
    "महा जल समाधान सिस्टम कसे काम करते?"
  ]
};

export const BOT_CONFIG = {
  name: 'WSSD AI-Assistant',
  fullName: 'Integrated Response Assistant',
  organization: 'Maha Jal Samadhan',
  department: 'WSSD Maharashtra',
  defaultModel: 'llama3.2:3b-instruct-q4_0'
};

export const API_ENDPOINTS = {
  QUERY: '/query/',
  HEALTH: '/health/',
  SUGGESTIONS: '/suggestions/',
  LANGUAGES: '/languages/',
  STATUS: '/status/'
};
