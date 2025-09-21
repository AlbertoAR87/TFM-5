/*
 * FacturaeIA - AI Module: RAG Chatbot
 * Answers user questions based on a knowledge base with embeddings.
 */

import { pipeline } from '@xenova/transformers';
import * as fs from 'fs/promises';
import { generateText } from '../connectors/gemini_api';
import type { KnowledgeChunk } from './embedding_generator';

const EMBEDDINGS_PATH = './database/embeddings.json';

let knowledgeBase: KnowledgeChunk[] | null = null;
let extractor: any = null;

// --- Helper function for vector similarity ---
function cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// --- Initialization ---
async function loadDependencies() {
    if (!knowledgeBase) {
        const fileContent = await fs.readFile(EMBEDDINGS_PATH, 'utf-8');
        knowledgeBase = JSON.parse(fileContent);
    }
    if (!extractor) {
        extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    }
}

/**
 * Finds the most relevant chunks from the knowledge base for a given question.
 * @param questionEmbedding The embedding of the user's question.
 * @param topK The number of chunks to return.
 * @returns An array of the most relevant text chunks.
 */
async function findRelevantChunks(questionEmbedding: number[], topK: number = 3): Promise<string[]> {
    if (!knowledgeBase) throw new Error('Knowledge base not loaded.');

    const similarities = knowledgeBase.map(chunk => ({
        text: chunk.text,
        similarity: cosineSimilarity(questionEmbedding, chunk.embedding)
    }));

    similarities.sort((a, b) => b.similarity - a.similarity);

    return similarities.slice(0, topK).map(chunk => chunk.text);
}

/**
 * Creates the final prompt for the Gemini model.
 * @param question The user's original question.
 * @param contextChunks The relevant chunks from the knowledge base.
 * @returns The complete prompt string.
 */
function createPrompt(question: string, contextChunks: string[]): string {
    const context = contextChunks.join('\n\n---\n\n');
    return `
        Eres un asistente fiscal experto y preciso. Responde la pregunta del usuario basándote ÚNICAMENTE en el siguiente contexto. No añadas información que no esté en el texto proporcionado.

        **Contexto:**
        ${context}

        **Pregunta del usuario:**
        ${question}

        **Respuesta:**
    `;
}

/**
 * Answers a user's fiscal question using the RAG pattern.
 * @param question The user's question.
 * @returns A promise that resolves to the AI-generated answer.
 */
export async function answerFiscalQuestion(question: string): Promise<string> {
    try {
        await loadDependencies();

        const questionEmbeddingOutput = await extractor(question, { pooling: 'mean', normalize: true });
        const questionEmbedding = Array.from(questionEmbeddingOutput.data as Float32Array);

        const relevantChunks = await findRelevantChunks(questionEmbedding);
        const prompt = createPrompt(question, relevantChunks);

        const answer = await generateText(prompt);
        return answer;

    } catch (error) {
        console.error('Error answering fiscal question:', error);
        return 'Lo siento, no he podido procesar tu pregunta en este momento.';
    }
}
