import OpenAI from "openai";
import { Persona } from '../types.ts';

/**
 * Gets a streamed response from the OpenAI API.
 * @param rawTranscript The user's question.
 * @param persona The selected persona for the AI.
 * @param apiKey The user's OpenAI API key.
 * @param onChunk A callback function to handle each received chunk of the response.
 * @param signal An AbortSignal to allow for cancelling the request.
 * @returns A promise that resolves when the stream is complete.
 */
export const getInterviewAnswerStream = async (
  rawTranscript: string,
  persona: Persona,
  apiKey: string,
  onChunk: (chunk: string) => void,
  signal: AbortSignal
): Promise<void> => {
  if (!apiKey) {
    throw new Error("OpenAI API key is required.");
  }

  const openai = new OpenAI({
    apiKey: apiKey,
    dangerouslyAllowBrowser: true,
  });

  const model = 'gpt-3.5-turbo'; // Switched to the faster model for better responsiveness
  const coreInstruction = `You are a professional being interviewed for a job. You have exactly 4 years of experience in your field. Your answers should be clear, confident, and concise, as if you were in a real interview.`;
  const roleSpecificPrompt = persona.prompt;

  // New, more robust correction instruction
  let correctionInstruction = `CRITICAL TASK: The user's question is a raw speech-to-text transcript and likely contains transcription errors. Your first step is to silently analyze and correct the transcript to understand the user's true intent. For example, if the user says "what about divors", you must interpret it as "what about DevOps". If they say "how do you handle sensible playbooks", you should understand it as "how do you handle Ansible playbooks".`;

  if (persona.correctionHints && persona.correctionHints.length > 0) {
    correctionInstruction += `\n\nPay close attention to technical jargon related to your role as a ${persona.name}. Common terms that are often misheard include: ${persona.correctionHints.join(', ')}. Use this context to deliver a precise and relevant answer.`;
  }
  
  correctionInstruction += `\n\nAfter correcting the question internally, provide your expert answer. DO NOT mention the correction process or the original, incorrect transcript in your response. Just give the answer to the corrected question.`;

  const combinedSystemInstruction = `${coreInstruction}\n\n${roleSpecificPrompt}\n\n${correctionInstruction}`;

  try {
    const stream = await openai.chat.completions.create({
      model: model,
      messages: [
        { role: 'system', content: combinedSystemInstruction },
        { role: 'user', content: rawTranscript }
      ],
      temperature: 0.7,
      top_p: 1,
      stream: true,
    });

    for await (const chunk of stream) {
      if (signal.aborted) {
        stream.controller.abort();
        break;
      }
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
        console.log('Stream aborted');
        return; // Suppress abort errors
    }
    console.error("Error calling OpenAI API:", error);
    if (error instanceof Error) {
      if ('status' in error && (error as any).status === 401) {
        throw new Error("Authentication failed. Please check if your API key is correct and active.");
      }
      if ('status' in error && (error as any).status === 429) {
        throw new Error("You have exceeded your API quota. Please check your plan and billing details.");
      }
      throw new Error(`API Error: ${error.message}`);
    }
    throw new Error("An unexpected error occurred while fetching the answer from the API.");
  }
};