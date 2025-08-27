import os

# API Configuration
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama2:latest")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploaded_files")
RATE_LIMIT_SECONDS = int(os.getenv("RATE_LIMIT_SECONDS", "2"))

# CORS Configuration for production
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000", 
    "https://mahajalsamadhan.in",
    "https://www.mahajalsamadhan.in"
]

# Language Configuration
SUPPORTED_LANGUAGES = {
    'en': 'English',
    'hi': 'Hindi', 
    'mr': 'Marathi'
}

STRICT_KB_ONLY = True  # Only answer from knowledge base

def print_config():
    print("🔧 BACKEND CONFIGURATION")
    print(f"   • Ollama URL: {OLLAMA_BASE_URL}")
    print(f"   • Model: {OLLAMA_MODEL}")
    print(f"   • Upload Dir: {UPLOAD_DIR}")
    print(f"   • Rate Limit: {RATE_LIMIT_SECONDS}s")
    print(f"   • Languages: {list(SUPPORTED_LANGUAGES.keys())}")
    print(f"   • KB Only Mode: {STRICT_KB_ONLY}")