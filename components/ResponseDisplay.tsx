import React from 'react';
import SpinnerIcon from './icons/SpinnerIcon.tsx';

interface SimpleMarkdownProps {
    text: string;
}

const SimpleMarkdown: React.FC<SimpleMarkdownProps> = ({ text }) => {
    // A function to parse a line of text into React nodes for inline formatting
    const renderInline = (line: string): React.ReactNode => {
        // This regex splits the string by markdown delimiters, keeping the delimiters
        // It handles **bold**, *italic*, and `code`.
        const parts = line.split(/(\*\*.*?\*\*|\*.*?\*|\`.*?\`)/g);

        return parts.filter(Boolean).map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={index}>{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('*') && part.endsWith('*')) {
                return <em key={index}>{part.slice(1, -1)}</em>;
            }
            if (part.startsWith('`') && part.endsWith('`')) {
                return <code key={index} className="bg-gray-800 rounded px-1 py-0.5 font-mono text-sm text-yellow-300">{part.slice(1, -1)}</code>;
            }
            // Return plain text parts as is
            return part;
        });
    };

    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: React.ReactNode[] = [];

    const flushList = () => {
        if (listItems.length > 0) {
            elements.push(<ul key={`ul-${elements.length}`} className="list-disc pl-6 space-y-2 my-4">{listItems}</ul>);
            listItems = [];
        }
    };

    lines.forEach((line, index) => {
        if (line.startsWith('### ')) {
            flushList();
            elements.push(<h3 key={index} className="text-xl font-semibold mt-4 mb-2 text-white">{renderInline(line.substring(4))}</h3>);
        } else if (line.startsWith('## ')) {
            flushList();
            elements.push(<h2 key={index} className="text-2xl font-bold mt-6 mb-3 text-white">{renderInline(line.substring(3))}</h2>);
        } else if (line.startsWith('# ')) {
            flushList();
            elements.push(<h1 key={index} className="text-3xl font-extrabold mt-8 mb-4 text-white">{renderInline(line.substring(2))}</h1>);
        } else if (line.match(/^(\*|\-)\s/)) {
            listItems.push(<li key={`${index}-${line}`}>{renderInline(line.substring(2))}</li>);
        } else if (line.trim() === '') {
            flushList();
            elements.push(<div key={`br-${index}`} className="h-4"></div>);
        } else {
            flushList();
            elements.push(<p key={index} className="leading-relaxed">{renderInline(line)}</p>);
        }
    });

    flushList(); // Add any remaining list items at the end

    return <div className="prose prose-invert max-w-none">{elements}</div>;
};


interface ResponseDisplayProps {
  question: string;
  liveTranscript: string;
  answer: string;
  isLoading: boolean;
  error: string;
}

const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ question, liveTranscript, answer, isLoading, error }) => {
  const hasContent = question || liveTranscript || answer || isLoading || error;

  if (!hasContent) {
    return (
        <div className="bg-gray-800/50 border border-dashed border-gray-600 p-8 rounded-xl text-center">
            <p className="text-gray-400">Click 'Start Listening' and ask an interview question. The answer will appear here.</p>
        </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 space-y-6">
      {/* Question Section */}
      <div>
        <h2 className="text-lg font-semibold text-blue-400 mb-2">Your Question:</h2>
        <div className="bg-gray-900 p-4 rounded-md min-h-[50px]">
          {liveTranscript ? (
             <p className="text-gray-300 italic">{liveTranscript}</p>
          ) : question ? (
             <p className="text-gray-300">{question}</p>
          ) : (
            <p className="text-gray-500 italic">Waiting for question...</p>
          )}
        </div>
      </div>

      {/* Answer Section */}
      <div>
        <h2 className="text-lg font-semibold text-green-400 mb-2">AI Answer:</h2>
        <div className="bg-gray-900 p-4 rounded-md min-h-[150px] text-gray-300">
          {isLoading && !answer && (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <SpinnerIcon />
              <p className="mt-2">Generating answer...</p>
            </div>
          )}
          {error && <p className="text-red-400">{error}</p>}
          <SimpleMarkdown text={answer} />
          {!isLoading && !error && !answer && !liveTranscript && !question && (
             <p className="text-gray-500 italic">Answer will appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResponseDisplay;