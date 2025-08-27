const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class ChatBotAPI {
  static async sendMessage(messageData) {
    try {
      const response = await fetch(`${API_BASE_URL}/query/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(messageData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async checkHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/health/`);
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  static async getSuggestions(language = 'en') {
    try {
      const response = await fetch(`${API_BASE_URL}/suggestions/?language=${language}`);
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    }
    return { suggestions: [] };
  }

  static async getSupportedLanguages() {
    try {
      const response = await fetch(`${API_BASE_URL}/languages/`);
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Failed to fetch languages:', error);
    }
    return { supported_languages: ['en', 'hi', 'mr'] };
  }
}

export default ChatBotAPI;
