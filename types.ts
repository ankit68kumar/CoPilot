
export interface Persona {
  id: string;
  name: string;
  prompt: string;
  color: string;
  activeColor: string;
  correctionHints?: string[];
}