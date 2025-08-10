import React from 'react';
import { Persona } from '../types.ts';
import { PERSONAS } from '../constants.ts';

interface PersonaSelectorProps {
  selectedPersona: Persona;
  onPersonaChange: (persona: Persona) => void;
  isDisabled: boolean;
}

const PersonaSelector: React.FC<PersonaSelectorProps> = ({ selectedPersona, onPersonaChange, isDisabled }) => {
  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold text-center text-gray-300 mb-4">
        Choose your role:
      </h2>
      <div className="flex flex-wrap justify-center gap-3 md:gap-4">
        {PERSONAS.map((persona) => {
          const isActive = selectedPersona.id === persona.id;
          return (
            <button
              key={persona.id}
              onClick={() => onPersonaChange(persona)}
              disabled={isDisabled}
              className={`
                px-4 py-2 rounded-lg font-bold text-white shadow-md transition-all duration-200 ease-in-out
                focus:outline-none ring-2 ring-transparent
                ${persona.color}
                ${isActive ? `ring-offset-2 ring-offset-gray-800 ${persona.activeColor}` : ''}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'transform hover:scale-105'}
              `}
              aria-pressed={isActive}
            >
              {persona.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PersonaSelector;