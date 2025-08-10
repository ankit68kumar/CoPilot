import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Persona } from './types.ts';
import { PERSONAS } from './constants.ts';
import { getInterviewAnswerStream } from './services/aiService.ts';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.ts';
import PersonaSelector from './components/PersonaSelector.tsx';
import RecordButton from './components/RecordButton.tsx';
import ResponseDisplay from './components/ResponseDisplay.tsx';

const KeyIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 0121 9z" />
    </svg>
);

interface ApiKeysFormProps {
    onSave: (keys: { openai: string }) => void;
    error: string | null;
}

const ApiKeysForm: React.FC<ApiKeysFormProps> = ({ onSave, error }) => {
    const [openAIKey, setOpenAIKey] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ openai: openAIKey });
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-gray-800 p-8 rounded-xl shadow-lg border border-gray-700">
                <header className="text-center mb-6">
                  <h1 className="text-3xl font-bold text-white mb-2">Welcome to Interview Co-pilot</h1>
                  <p className="text-gray-400">Please enter your OpenAI API Key to begin.</p>
                </header>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="openai_key" className="block text-sm font-medium text-gray-300 mb-2">OpenAI API Key</label>
                            <input
                                id="openai_key"
                                type="password"
                                value={openAIKey}
                                onChange={(e) => setOpenAIKey(e.target.value)}
                                placeholder="sk-..."
                                className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                aria-label="OpenAI API Key"
                            />
                            <p className="text-xs text-gray-500 mt-1">Used for generating interview answers. Get one from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">OpenAI</a>.</p>
                        </div>
                    </div>

                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                    
                    <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50"
                        disabled={!openAIKey}
                    >
                        <KeyIcon />
                        Save and Start
                    </button>
                </form>
                 <p className="text-xs text-gray-500 mt-6 text-center">
                    Your key is stored securely in your browser's local storage and is never sent anywhere else.
                </p>
            </div>
        </div>
    );
};

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<Persona>(PERSONAS[0]);
  const [question, setQuestion] = useState<string>('');
  const [answer, setAnswer] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimeoutRef = useRef<number | null>(null);
  
  useEffect(() => {
    const storedOpenAIKey = localStorage.getItem('openai_api_key');
    if (storedOpenAIKey) {
        setApiKey(storedOpenAIKey);
    }
  }, []);

  const handleSaveApiKey = (keys: { openai: string; }) => {
    let errorMsg = '';
    if (!keys.openai || !keys.openai.trim().startsWith('sk-')) {
        errorMsg = 'Please provide a valid OpenAI API key starting with "sk-".';
    }

    if (errorMsg) {
        setError(errorMsg);
    } else {
        setApiKey(keys.openai);
        localStorage.setItem('openai_api_key', keys.openai);
        setError('');
    }
  };

  const handleClearApiKey = () => {
    setApiKey(null);
    localStorage.removeItem('openai_api_key');
  };

  const { isListening, transcript, startListening, stopListening, isSupported, error: speechError } = useSpeechRecognition({ 
    onStop: (finalTranscript) => {
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current);
        }
        setQuestion(finalTranscript);
    }
  });
  
  useEffect(() => {
      if (speechError) {
          setError(`Speech Recognition Error: ${speechError}`);
      }
  }, [speechError]);

  useEffect(() => {
    if (!isListening || !transcript.trim()) {
        return;
    }

    if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
    }
    
    setQuestion(transcript); // Update question for live display

    debounceTimeoutRef.current = window.setTimeout(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;

        setAnswer('');
        setIsGenerating(true);
        setError('');
        
        getInterviewAnswerStream(
            transcript,
            selectedPersona,
            apiKey!,
            (chunk) => setAnswer(prev => prev + chunk),
            controller.signal
        )
        .catch(err => {
            if (err.name !== 'AbortError') {
                setError(`Streaming failed: ${err.message}`);
                setIsGenerating(false);
            }
        })
        .finally(() => {
            if (!controller.signal.aborted) {
                setIsGenerating(false);
            }
        });
    }, 50); // Reduced delay for maximum responsiveness

    return () => {
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current);
        }
    };
  }, [transcript, isListening, selectedPersona, apiKey]);

  if (!apiKey) {
    return <ApiKeysForm onSave={handleSaveApiKey} error={error} />;
  }
  
  const handleStartListening = () => {
      setQuestion('');
      setAnswer('');
      setError('');
      startListening();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <div className="container mx-auto max-w-4xl p-4 md:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white">Interview Co-pilot</h1>
          <p className="text-gray-400 mt-2">Your AI-powered partner for interview success.</p>
        </header>

        <main className="space-y-8">
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <div className="flex flex-col items-center justify-between gap-8">
              <PersonaSelector
                selectedPersona={selectedPersona}
                onPersonaChange={setSelectedPersona}
                isDisabled={isListening || isGenerating}
              />
              <RecordButton
                isListening={isListening}
                isGenerating={isGenerating}
                onStart={handleStartListening}
                onStop={stopListening}
                isSupported={isSupported}
              />
            </div>
             {!isSupported && (
                <p className="text-center text-red-400 mt-4">
                    Speech recognition is not supported on this browser. Please use Chrome or Edge.
                </p>
            )}
          </div>
          
          <ResponseDisplay
            question={question}
            liveTranscript={isListening ? transcript : ''}
            answer={answer}
            isLoading={isGenerating && !answer} // Show spinner only if no answer has started streaming yet
            error={error}
          />

        </main>
        <footer className="text-center mt-12 text-gray-500 text-sm">
            <p>
                Powered by OpenAI | <button onClick={handleClearApiKey} className="underline hover:text-gray-300">Change API Key</button>
            </p>
        </footer>
      </div>
    </div>
  );
};

export default App;