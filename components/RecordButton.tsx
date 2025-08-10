import React from 'react';
import MicIcon from './icons/MicIcon.tsx';
import SpinnerIcon from './icons/SpinnerIcon.tsx';

interface RecordButtonProps {
  isListening: boolean;
  isGenerating: boolean;
  isSupported: boolean;
  onStart: () => void;
  onStop: () => void;
}

const RecordButton: React.FC<RecordButtonProps> = ({ isListening, isGenerating, isSupported, onStart, onStop }) => {
  const isDisabled = isGenerating || !isSupported;
  
  const handleClick = () => {
    if (isListening) {
      onStop();
    } else {
      onStart();
    }
  };

  const getButtonText = () => {
    if (isGenerating) return 'Processing...';
    if (isListening) return 'Stop Listening';
    return 'Start Listening';
  };

  const buttonBaseClasses = "w-full md:w-auto flex-shrink-0 relative font-bold py-3 px-6 rounded-lg shadow-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 disabled:cursor-not-allowed";
  const buttonColorClasses = isListening 
    ? "bg-red-600 hover:bg-red-700 text-white ring-red-400" 
    : "bg-blue-600 hover:bg-blue-700 text-white ring-blue-400";
  const disabledClasses = isDisabled ? "opacity-50 bg-gray-600" : "";

  return (
    <div className="w-full md:w-auto self-end">
      <button
        onClick={handleClick}
        disabled={isDisabled}
        className={`${buttonBaseClasses} ${buttonColorClasses} ${disabledClasses}`}
      >
        <span className="flex items-center justify-center gap-2">
          {isGenerating ? <SpinnerIcon /> : <MicIcon isListening={isListening} />}
          {getButtonText()}
        </span>
      </button>
    </div>
  );
};

export default RecordButton;