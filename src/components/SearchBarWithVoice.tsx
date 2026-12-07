import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, Mic, MicOff, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { TempleSummary } from '../types/temple';

interface SearchBarWithVoiceProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: (query: string) => void;
  onSelectSlug?: (slug: string) => void;
  placeholder?: string;
  variant?: 'hero' | 'compact';
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export const SearchBarWithVoice: React.FC<SearchBarWithVoiceProps> = ({
  value,
  onChange,
  onSubmit,
  onSelectSlug,
  placeholder,
  variant = 'hero',
}) => {
  const { language, bi } = useLanguage();
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<TempleSummary[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSuggestLoading(true);
      try {
        const res = await fetch(`/api/temples?q=${encodeURIComponent(trimmed)}&limit=6`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.temples ?? []);
        }
      } catch {
        // Ignore transient suggestion network errors
      } finally {
        setSuggestLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [value]);

  const handleVoiceToggle = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setVoiceNote(
        bi(
          'Voice input requires a browser supporting Web Speech API (Chrome or Edge). Please type your query.',
          'ಧ್ವನಿ ಹುಡುಕಾಟಕ್ಕೆ Web Speech API ಬೆಂಬಲವಿರುವ ಬ್ರೌಸರ್ (Chrome/Edge) ಅಗತ್ಯವಿದೆ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ.'
        )
      );
      return;
    }

    setVoiceNote(null);
    const recognition = new SpeechCtor();
    recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim() ?? '';
      if (transcript) {
        onChange(transcript);
        setShowDropdown(false);
        onSubmit(transcript);
      }
    };

    recognition.onerror = () => {
      setListening(false);
      setVoiceNote(
        bi(
          'Microphone permission was denied or no speech was detected.',
          'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ ಅಥವಾ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ.'
        )
      );
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    onSubmit(value.trim());
  };

  const defaultPlaceholder =
    placeholder ||
    bi(
      'Search any Indian temple in English or ಕನ್ನಡ (e.g., Meenakshi, Kedarnath, ಬೇಲೂರು, Kashi, Somnath)...',
      'ಭಾರತದ ಯಾವುದೇ ದೇವಾಲಯವನ್ನು ಹುಡುಕಿ (ಉದಾ: ಮೀನಾಕ್ಷಿ, ಕೇದಾರನಾಥ, ಬೇಲೂರು, ತಿರುಪತಿ, Hampi)...'
    );

  const isHero = variant === 'hero';

  return (
    <div ref={containerRef} className="relative z-30 w-full">
      <form
        onSubmit={handleFormSubmit}
        className={`flex items-center overflow-hidden rounded-lg border transition-all duration-200 ${
          isHero
            ? 'border-[#C59B48]/70 bg-[#FAF8F4] shadow-[0_20px_50px_rgba(0,0,0,0.45)] focus-within:border-[#E6C785]'
            : 'border-stone-300 bg-white shadow-sm focus-within:border-[#9A7026]'
        }`}
      >
        <div className="flex items-center pl-4 text-stone-500">
          <Search className="h-5 w-5" aria-hidden="true" />
        </div>
        <input
          type="text"
          value={value}
          onFocus={() => {
            if (value.trim().length >= 2) setShowDropdown(true);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setShowDropdown(e.target.value.trim().length >= 2);
          }}
          placeholder={defaultPlaceholder}
          aria-label={bi('Search Indian temples', 'ಭಾರತೀಯ ದೇವಾಲಯಗಳನ್ನು ಹುಡುಕಿ')}
          className={`w-full bg-transparent px-3 text-[#1C1917] placeholder:text-stone-500 focus:outline-none ${
            isHero ? 'py-4 text-base' : 'py-3 text-sm'
          }`}
        />

        <button
          type="button"
          onClick={handleVoiceToggle}
          title={bi('Voice search (English / Kannada)', 'ಧ್ವನಿ ಹುಡುಕಾಟ (ಇಂಗ್ಲಿಷ್ / ಕನ್ನಡ)')}
          aria-label={bi('Voice search', 'ಧ್ವನಿ ಹುಡುಕಾಟ')}
          className={`mr-1.5 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors ${
            listening
              ? 'bg-[#9A3412] text-white'
              : 'text-stone-600 hover:bg-stone-200/70 hover:text-[#1C1917]'
          }`}
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        <button
          type="submit"
          className={`shrink-0 cursor-pointer whitespace-nowrap bg-[#1C1917] font-medium text-[#FAF8F4] transition-colors hover:bg-[#9A7026] ${
            isHero ? 'px-7 py-4 text-sm tracking-wide' : 'px-5 py-3 text-sm'
          }`}
        >
          {bi('Search', 'ಹುಡುಕಿ')}
        </button>
      </form>

      {/* Live Typeahead Autocomplete Dropdown */}
      {showDropdown && value.trim().length >= 2 && (
        <div className="absolute right-0 left-0 mt-2 overflow-hidden rounded-lg border border-stone-300 bg-[#FAF8F4] text-[#1C1917] shadow-2xl">
          {suggestLoading ? (
            <div className="px-4 py-3 text-xs text-stone-500">
              {bi('Searching archive index...', 'ದಾಖಲೆಗಳನ್ನು ಹುಡುಕುತ್ತಿದೆ...')}
            </div>
          ) : suggestions.length > 0 ? (
            <div className="divide-y divide-stone-200">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setShowDropdown(false);
                    if (onSelectSlug) {
                      onSelectSlug(item.slug);
                    } else {
                      onSubmit(item.canonicalNameEn);
                    }
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[#EFE9DD]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-semibold text-[#1C1917]">
                      {bi(item.canonicalNameEn, item.canonicalNameKn)}
                    </p>
                    <p className="truncate text-xs text-stone-600">
                      {item.district}, {item.state}
                      {item.dynasty ? ` · ${item.dynasty}` : ''}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#9A7026]" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setShowDropdown(false);
                  onSubmit(value.trim());
                }}
                className="flex w-full cursor-pointer items-center justify-between bg-[#F3EFE6] px-4 py-2.5 text-xs font-medium text-[#9A7026] hover:bg-[#EBE3D3]"
              >
                <span>
                  {bi(
                    `View all search results for "${value.trim()}"`,
                    `"${value.trim()}" ಗಾಗಿ ಎಲ್ಲಾ ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಿ`
                  )}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowDropdown(false);
                onSubmit(value.trim());
              }}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left text-xs text-stone-700 hover:bg-[#EFE9DD]"
            >
              <span className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#9A7026]" />
                <span>
                  {bi(
                    `Not in the 40-temple sample catalog — click to search "${value.trim()}" across all of India`,
                    `40-ದೇಗುಲ ಮಾದರಿ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ — "${value.trim()}" ಅನ್ನು ಭಾರತದಾದ್ಯಂತ ಹುಡುಕಲು ಕ್ಲಿಕ್ ಮಾಡಿ`
                  )}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#9A7026]" />
            </button>
          )}
        </div>
      )}

      {listening && (
        <p className="mt-2 text-xs text-[#E6C785]">
          {bi(
            `Listening in ${language === 'kn' ? 'Kannada (kn-IN)' : 'English (en-IN)'}... Speak a temple name.`,
            `${language === 'kn' ? 'ಕನ್ನಡದಲ್ಲಿ' : 'ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ'} ಆಲಿಸಲಾಗುತ್ತಿದೆ... ದೇವಾಲಯದ ಹೆಸರು ಹೇಳಿ.`
          )}
        </p>
      )}
      {voiceNote && <p className="mt-2 text-xs text-amber-300">{voiceNote}</p>}
    </div>
  );
};
