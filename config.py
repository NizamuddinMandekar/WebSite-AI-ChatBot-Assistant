import os

# API Configuration - Optimized for speed
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:3b-instruct-q4_0")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploaded_files")
RATE_LIMIT_SECONDS = int(os.getenv("RATE_LIMIT_SECONDS", "1"))  # Reduced from 2 to 1 second

# CORS Configuration for production
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000", 
    "https://mahajalsamadhan.in",
    "https://www.mahajalsamadhan.in"
]

# Language Configuration - STRICT dropdown enforcement
SUPPORTED_LANGUAGES = {
    'en': 'English',
    'hi': 'Hindi', 
    'mr': 'Marathi'
}

# Performance Settings
STRICT_KB_ONLY = True  # Only answer from knowledge base
ENABLE_CACHING = True  # Enable query caching for speed
MAX_CACHE_SIZE = 100   # Limit cache size for memory efficiency
CACHE_TTL_SECONDS = 3600  # 1 hour cache TTL

# Ollama Optimization Settings
OLLAMA_TIMEOUT = 15    # Reduced timeout for faster failures
MAX_RESPONSE_LENGTH = 150  # Limit response length for speed
ENABLE_ASYNC_PROCESSING = True

# Language Processing Settings
FORCE_DROPDOWN_LANGUAGE = True  # ALWAYS use dropdown selection, never auto-detect
LANGUAGE_DETECTION_FALLBACK = False  # Disable auto-detection fallback

def print_config():
    print("🔧 OPTIMIZED BACKEND CONFIGURATION")
    print(f"   • Ollama URL: {OLLAMA_BASE_URL}")
    print(f"   • Model: {OLLAMA_MODEL}")
    print(f"   • Upload Dir: {UPLOAD_DIR}")
    print(f"   • Rate Limit: {RATE_LIMIT_SECONDS}s (optimized)")
    print(f"   • Languages: {list(SUPPORTED_LANGUAGES.keys())}")
    print(f"   • KB Only Mode: {STRICT_KB_ONLY}")
    print(f"   • Caching: {'Enabled' if ENABLE_CACHING else 'Disabled'}")
    print(f"   • Max Cache Size: {MAX_CACHE_SIZE}")
    print(f"   • Cache TTL: {CACHE_TTL_SECONDS}s")
    print(f"   • Ollama Timeout: {OLLAMA_TIMEOUT}s")
    print(f"   • Max Response: {MAX_RESPONSE_LENGTH} chars")
    print(f"   • Force Dropdown Lang: {FORCE_DROPDOWN_LANGUAGE}")

def get_optimized_settings():
    """Get all optimization settings as a dictionary"""
    return {
        "performance": {
            "rate_limit_seconds": RATE_LIMIT_SECONDS,
            "ollama_timeout": OLLAMA_TIMEOUT,
            "max_response_length": MAX_RESPONSE_LENGTH,
            "enable_caching": ENABLE_CACHING,
            "max_cache_size": MAX_CACHE_SIZE,
            "cache_ttl_seconds": CACHE_TTL_SECONDS
        },
        "language": {
            "supported_languages": SUPPORTED_LANGUAGES,
            "force_dropdown_language": FORCE_DROPDOWN_LANGUAGE,
            "language_detection_fallback": LANGUAGE_DETECTION_FALLBACK
        },
        "system": {
            "strict_kb_only": STRICT_KB_ONLY,
            "enable_async_processing": ENABLE_ASYNC_PROCESSING,
            "upload_directory": UPLOAD_DIR
        }
    }

# Environment-specific optimizations
if os.getenv("DEPLOYMENT_ENV") == "production":
    RATE_LIMIT_SECONDS = 2  # Slightly higher for production
    MAX_CACHE_SIZE = 200    # Larger cache for production
    print("Applied production optimizations")
elif os.getenv("DEPLOYMENT_ENV") == "development":
    RATE_LIMIT_SECONDS = 0.5  # Very fast for development
    MAX_CACHE_SIZE = 50       # Smaller cache for development
    print("Applied development optimizations")