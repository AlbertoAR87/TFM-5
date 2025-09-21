/*
 * FacturaeIA - Gemini API Connector
 * Manages the connection and calls to the Google Gemini API.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// Get the API key from environment variables
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not defined in environment variables.');
}

// Initialize the main AI client
const genAI = new GoogleGenerativeAI(apiKey);

// Pre-configured model instance for text-only generation
export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-pro' });

/**
 * A simple wrapper to generate text content using a given prompt.
 * @param prompt The text prompt to send to the model.
 * @returns The generated text as a string.
 */
export async function generateText(prompt: string): Promise<string> {
    try {
        const result = await geminiModel.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Error generating text with Gemini:', error);
        throw new Error('Failed to generate text from Gemini API.');
    }
}
