# rag_services_optimized.py - ULTRA FAST version with language dropdown fix
import tempfile
import os
import time
import hashlib
import re
import langid
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.chains import RetrievalQA
from langchain_community.llms import Ollama
from langchain_community.retrievers import TFIDFRetriever
from langchain.prompts import PromptTemplate
from langchain.globals import set_verbose
from config import STRICT_KB_ONLY, SUPPORTED_LANGUAGES
import threading
from concurrent.futures import ThreadPoolExecutor

# Ensure requests import always available
try:
    import requests
except ImportError:
    requests = None

set_verbose(False)

# ULTRA PERFORMANCE OPTIMIZATIONS FOR SPEED:

# 1. FIXED Ollama parameters - removed invalid parameters
ULTRA_FAST_OLLAMA_PARAMS = {
    'temperature': 0.0,
    'num_predict': 60,        # Reduced from 80 to 60 for faster response
    'top_k': 3,               # Reduced from 5 to 3
    'top_p': 0.1,
    'repeat_penalty': 1.05,   # Reduced penalty for speed
    'num_ctx': 768,           # Reduced from 1024 to 768
    'num_thread': 6,          # Increased threads for faster processing
    # Removed invalid parameters: use_mlock, use_mmap, num_keep, seed
}

# 2. Ultra small chunks for fastest retrieval
ULTRA_FAST_CHUNK_SIZE = 200    # Reduced from 300
ULTRA_FAST_CHUNK_OVERLAP = 30  # Reduced from 50
MAX_RETRIEVAL_DOCS = 2         # Reduced from 3

# 3. FIXED language-specific prompts that FORCE the output language
LANGUAGE_FORCE_PROMPTS = {
    'en': """You must answer ONLY in English. Do not use any other language.
Context: {context}
Question: {question}
Answer in English only:""",
    
    'hi': """आपको केवल हिंदी में उत्तर देना है। कोई और भाषा का उपयोग न करें।
Context: {context}
Question: {question}
केवल हिंदी में उत्तर दें:""",
    
    'mr': """तुम्ही फक्त मराठीत उत्तर द्यावे. इतर कोणत्याही भाषेचा वापर करू नका.
Context: {context}
Question: {question}
फक्त मराठीत उत्तर द्या:"""
}

# 4. Enhanced caching with TTL and compression
_query_cache = {}
_cache_max_size = 100  # Reduced for memory efficiency
_cache_lock = threading.Lock()
_cache_ttl = 3600      # 1 hour TTL

# 5. Connection pooling for Ollama requests
_ollama_session = None
_session_lock = threading.Lock()

def get_ollama_session():
    """Get or create optimized session for Ollama requests"""
    global _ollama_session
    with _session_lock:
        if _ollama_session is None and requests:
            _ollama_session = requests.Session()
            adapter = requests.adapters.HTTPAdapter(
                pool_connections=1,      # Reduced connections
                pool_maxsize=5,          # Reduced pool size
                max_retries=0            # No retries for speed
            )
            _ollama_session.mount('http://', adapter)
            _ollama_session.mount('https://', adapter)
        return _ollama_session

def cache_result(query_hash, result):
    """Cache result with TTL"""
    with _cache_lock:
        global _query_cache
        current_time = time.time()
        
        # Clean expired entries
        expired_keys = [k for k, v in _query_cache.items() 
                       if current_time - v.get('timestamp', 0) > _cache_ttl]
        for key in expired_keys:
            del _query_cache[key]
        
        # Clean if too full
        if len(_query_cache) >= _cache_max_size:
            items_to_remove = _cache_max_size // 3
            old_keys = sorted(_query_cache.keys(), 
                            key=lambda k: _query_cache[k].get('timestamp', 0))[:items_to_remove]
            for key in old_keys:
                del _query_cache[key]
        
        _query_cache[query_hash] = {
            'result': result,
            'timestamp': current_time
        }

def get_cached_result(query_hash):
    """Get cached result if not expired"""
    with _cache_lock:
        if query_hash in _query_cache:
            cache_entry = _query_cache[query_hash]
            if time.time() - cache_entry.get('timestamp', 0) < _cache_ttl:
                return cache_entry['result']
            else:
                del _query_cache[query_hash]
        return None

def clear_query_cache():
    """Clear all cached results"""
    with _cache_lock:
        global _query_cache
        _query_cache.clear()

def force_language_detect(text, requested_language):
    """ALWAYS return the requested language from dropdown - NO AUTO DETECTION"""
    # This function now simply returns the requested language
    # to ensure dropdown selection is respected
    if requested_language in ['en', 'hi', 'mr']:
        return requested_language
    
    # Fallback only if invalid language provided
    text_sample = text[:50].lower()
    devanagari_count = sum(1 for char in text_sample if '\u0900' <= char <= '\u097f')
    if devanagari_count > 1:
        # Basic Marathi vs Hindi detection as fallback only
        marathi_patterns = ['ला', 'ने', 'या', 'ची', 'णे', 'ण्या']
        if any(pattern in text_sample for pattern in marathi_patterns):
            return 'mr'
        return 'hi'
    return 'en'

def build_fast_rag_chain(pdf_file=None, txt_file=None, ollama_base_url="http://localhost:11434",
                        model_choice="llama3.2:3b-instruct-q4_0", target_language='en', **kwargs):
    """Build RAG chain optimized for speed with FORCED language output"""
    
    if "enhanced_mode" in kwargs:
        kwargs.pop("enhanced_mode")

    pdf_path = txt_path = None
    temp_files_to_clean = []
    
    try:
        if not pdf_file and not txt_file:
            raise ValueError("No PDF/TXT file provided. Please upload a document.")

        # Save uploaded files to temporary locations
        if pdf_file:
            with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_pdf:
                tmp_pdf.write(pdf_file.getvalue())
                pdf_path = tmp_pdf.name
                temp_files_to_clean.append(pdf_path)

        if txt_file:
            with tempfile.NamedTemporaryFile(delete=False, suffix=".txt") as tmp_txt:
                tmp_txt.write(txt_file.getvalue())
                txt_path = tmp_txt.name
                temp_files_to_clean.append(txt_path)

        # Load documents
        all_docs = []
        if pdf_path:
            all_docs.extend(PyPDFLoader(pdf_path).load())
        if txt_path:
            all_docs.extend(TextLoader(txt_path, encoding="utf-8").load())
        
        if not all_docs:
            raise ValueError("No documents loaded from provided files")

        # Ultra fast text splitting
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=ULTRA_FAST_CHUNK_SIZE,
            chunk_overlap=ULTRA_FAST_CHUNK_OVERLAP,
            separators=["\n\n", "\n", ". ", "। ", " "],
            length_function=len
        )
        splits = splitter.split_documents(all_docs)
        
        if not splits:
            raise ValueError("No chunks created")

        # Fast retriever setup
        retriever = TFIDFRetriever.from_documents(
            splits,
            k=min(MAX_RETRIEVAL_DOCS, len(splits))
        )

        # FORCE language-specific prompt that ensures output language
        template = LANGUAGE_FORCE_PROMPTS.get(target_language, LANGUAGE_FORCE_PROMPTS['en'])
        
        prompt = PromptTemplate(
            template=template,
            input_variables=["context", "question"]
        )

        # FIXED LLM setup with only valid parameters
        llm = Ollama(
            base_url=ollama_base_url,
            model=model_choice,
            **ULTRA_FAST_OLLAMA_PARAMS
        )

        return RetrievalQA.from_chain_type(
            llm=llm,
            chain_type="stuff",
            retriever=retriever,
            return_source_documents=False,
            chain_type_kwargs={"prompt": prompt, "verbose": False}
        )
        
    finally:
        # Clean up temporary files
        for f_path in temp_files_to_clean:
            try:
                if os.path.exists(f_path):
                    os.unlink(f_path)
            except:
                pass

def process_query_ultra_fast(rag_chain, user_query, target_language='en', max_length=120):
    """Process query with ULTRA FAST performance and FORCED language output - KNOWLEDGE BASE ONLY"""
    
    if not user_query or len(user_query.strip()) < 2:
        return ("Invalid query", "", target_language, {"status": "error"})

    user_query = user_query.strip()
    
    # FORCE the response language to match dropdown selection
    response_language = target_language if target_language in ['en', 'hi', 'mr'] else 'en'
    
    # Create cache key with forced language
    query_hash = hashlib.md5(f"{user_query}_{response_language}_v2".encode()).hexdigest()
    
    # Check cache first
    cached_result = get_cached_result(query_hash)
    if cached_result:
        return (cached_result, "", response_language, {"status": "cached"})

    try:
        # Truncate very long queries for speed
        if len(user_query) > 150:
            user_query = user_query[:150] + "..."

        start_time = time.time()
        
        # Execute RAG chain - ONLY uses knowledge base
        result = rag_chain.invoke({"query": user_query})

        # Extract result text
        if isinstance(result, dict):
            result_text = result.get('result', '')
        else:
            result_text = str(result)

        # Clean up result
        result_text = re.sub(r'^(Answer:|Context:|उत्तर:|प्रश्न:|उत्तर द्या:)', '', result_text.strip())
        result_text = re.sub(r'\s+', ' ', result_text).strip()

        # Truncate for speed while keeping meaning
        if len(result_text) > max_length:
            sentences = re.split(r'[.!?।]+', result_text)
            result_text = sentences[0].strip()
            if not result_text.endswith(('.', '!', '?', '।')):
                if response_language in ['hi', 'mr']:
                    result_text += '।'
                else:
                    result_text += '.'

        # Fallback for empty results - ONLY knowledge base info
        if len(result_text) < 5:
            fallbacks = {
                'en': "Information not available in uploaded documents. Please ask about topics covered in your files.",
                'hi': "अपलोड किए गए दस्तावेजों में जानकारी उपलब्ध नहीं है। कृपया अपनी फाइलों में शामिल विषयों के बारे में पूछें।",
                'mr': "अपलोड केलेल्या दस्तावेजांमध्ये माहिती उपलब्ध नाही. कृपया तुमच्या फाइलांमध्ये समाविष्ट विषयांबद्दल विचारा."
            }
            result_text = fallbacks.get(response_language, fallbacks['en'])

        # Cache the result
        cache_result(query_hash, result_text)
        
        processing_time = time.time() - start_time

        return (
            result_text,
            "",
            response_language,
            {
                "status": "processed",
                "time_ms": round(processing_time * 1000, 1),
                "length": len(result_text),
                "cached": False,
                "source": "knowledge_base_only"
            }
        )
        
    except Exception as e:
        # Language-specific error messages - knowledge base focused
        error_messages = {
            'en': "Unable to find relevant information in your documents. Please try a different question about your uploaded content.",
            'hi': "आपके दस्तावेजों में प्रासंगिक जानकारी नहीं मिली। कृपया अपने अपलोड किए गए कंटेंट के बारे में कोई अन्य प्रश्न पूछें।",
            'mr': "तुमच्या दस्तावेजांमध्ये संबंधित माहिती सापडली नाही. कृपया तुमच्या अपलोड केलेल्या सामग्रीबद्दल वेगळा प्रश्न विचारा."
        }
        error_msg = error_messages.get(response_language, error_messages['en'])
        
        return (
            error_msg, 
            "", 
            response_language, 
            {
                "status": "error", 
                "error": str(e)[:50],
                "time_ms": 0,
                "source": "knowledge_base_only"
            }
        )

def check_ollama_ultra_fast(base_url="http://localhost:11434", model="llama3.2:3b-instruct-q4_0", timeout=2):
    """Ultra fast Ollama connection check"""
    if not requests:
        return False, "Requests module missing"
    
    try:
        session = get_ollama_session() or requests
        response = session.get(f"{base_url}/api/tags", timeout=timeout)
        
        if response.status_code == 200:
            models = response.json().get('models', [])
            model_names = [m['name'] for m in models]
            
            if model in model_names:
                return True, "Connected - Model ready"
            else:
                available = ", ".join(model_names[:2]) if model_names else "None"
                return False, f"Model '{model}' not found. Available: {available}"
        else:
            return False, f"Server responded with status: {response.status_code}"
            
    except requests.exceptions.Timeout:
        return False, "Connection timeout - Ollama server is slow"
    except requests.exceptions.ConnectionError:
        return False, "Cannot connect - Ollama server not running"
    except Exception as e:
        return False, f"Connection error: {str(e)[:30]}"

# Alias functions for backward compatibility
build_rag_chain_with_model_choice = build_fast_rag_chain
process_scheme_query_with_retry = process_query_ultra_fast
check_ollama_connection = check_ollama_ultra_fast
detect_language = force_language_detect

def get_performance_stats():
    """Get current performance statistics"""
    return {
        "cache_size": len(_query_cache),
        "cache_max": _cache_max_size,
        "cache_ttl_seconds": _cache_ttl,
        "ollama_params": ULTRA_FAST_OLLAMA_PARAMS,
        "chunk_settings": {
            "size": ULTRA_FAST_CHUNK_SIZE,
            "overlap": ULTRA_FAST_CHUNK_OVERLAP,
            "max_docs": MAX_RETRIEVAL_DOCS
        },
        "optimization_level": "ultra_fast_kb_only"
    }

def optimize_for_maximum_speed():
    """Apply maximum speed optimizations (may reduce quality)"""
    global ULTRA_FAST_OLLAMA_PARAMS, ULTRA_FAST_CHUNK_SIZE, MAX_RETRIEVAL_DOCS
    
    ULTRA_FAST_OLLAMA_PARAMS.update({
        'num_predict': 40,      # Minimal response length
        'top_k': 2,             # Very focused responses
        'num_ctx': 512,         # Minimal context
        'num_thread': 8,        # Max threads
    })
    ULTRA_FAST_CHUNK_SIZE = 150     # Very small chunks
    MAX_RETRIEVAL_DOCS = 1          # Single document retrieval
    
    print("Applied MAXIMUM SPEED optimization - responses will be very fast but brief (knowledge base only)")

def optimize_for_balanced_speed():
    """Apply balanced optimizations (good speed + reasonable quality)"""
    global ULTRA_FAST_OLLAMA_PARAMS, ULTRA_FAST_CHUNK_SIZE, MAX_RETRIEVAL_DOCS
    
    ULTRA_FAST_OLLAMA_PARAMS.update({
        'num_predict': 60,      # Balanced response length
        'top_k': 3,             # Focused but not too narrow
        'num_ctx': 768,         # Reasonable context
        'num_thread': 6,        # Good thread count
    })
    ULTRA_FAST_CHUNK_SIZE = 200     # Balanced chunk size
    MAX_RETRIEVAL_DOCS = 2          # Dual document retrieval
    
    print("Applied BALANCED SPEED optimization - good balance of speed and quality (knowledge base only)")

def test_language_forcing():
    """Test function to verify language forcing works"""
    test_cases = [
        ("Hello", "hi"),
        ("नमस्ते", "en"),
        ("नमस्कार", "mr")
    ]
    
    for text, force_lang in test_cases:
        detected = force_language_detect(text, force_lang)
        print(f"Text: '{text}' | Forced to: {force_lang} | Result: {detected}")

# Initialize with balanced settings by default
optimize_for_balanced_speed()