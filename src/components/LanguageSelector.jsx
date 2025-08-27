import React from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../utils/constants';

const LanguageSelector = ({ 
  currentLanguage, 
  onLanguageChange, 
  isOpen, 
  onToggle,
  disabled = false 
}) => {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        disabled={disabled}
        className="flex items-center space-x-1 bg-orange-400 hover:bg-orange-300 disabled:bg-gray-400 px-3 py-1 rounded-md text-white text-sm transition-colors"
      >
        <Globe className="h-4 w-4" />
        <span>{SUPPORTED_LANGUAGES[currentLanguage]?.name || 'English'}</span>
        <ChevronDown className="h-3 w-3" />
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 mt-1 bg-white rounded-md shadow-lg border min-w-32 z-20">
          {Object.entries(SUPPORTED_LANGUAGES).map(([code, lang]) => (
            <button
              key={code}
              onClick={() => {
                onLanguageChange(code);
                onToggle();
              }}
              className={`w-full text-left px-3 py-2 text-sm transition-colors first:rounded-t-md last:rounded-b-md ${
                code === currentLanguage
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="mr-2">{lang.flag}</span>
              {lang.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
