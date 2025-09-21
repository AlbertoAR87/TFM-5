/*
 * FacturaeIA - AI Module: Embedding Generator
 * Reads the knowledge base, generates vector embeddings, and saves them.
 */

import { pipeline } from '@xenova/transformers';
import * as fs from 'fs/promises';

const KNOWLEDGE_BASE_PATH = './ai_modules/knowledge_base.txt';
const EMBEDDINGS_PATH = './database/embeddings.json';

// Define the structure for storing embeddings
export interface KnowledgeChunk {
    text: string;
    embedding: number[];
}

/**
 * Reads the knowledge base, generates embeddings for each chunk, and saves them to a file.
 * This function should be run offline as part of a build or setup process.
 */
export async function generateAndSaveEmbeddings() {
    try {
        console.log('Loading feature-extraction model...');
        const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

        console.log('Reading knowledge base...');
        const content = await fs.readFile(KNOWLEDGE_BASE_PATH, 'utf-8');
        const chunks = content.split('\n---\n').map(chunk => chunk.trim()).filter(chunk => chunk.length > 0);

        const embeddings: KnowledgeChunk[] = [];

        console.log(`Generating embeddings for ${chunks.length} chunks...`);
        for (const text of chunks) {
            const output = await extractor(text, { pooling: 'mean', normalize: true });
            const embedding = Array.from(output.data as Float32Array);
            embeddings.push({ text, embedding });
        }

        console.log('Saving embeddings to file...');
        await fs.writeFile(EMBEDDINGS_PATH, JSON.stringify(embeddings, null, 2));

        console.log(`Successfully generated and saved ${embeddings.length} embeddings to ${EMBEDDINGS_PATH}`);

    } catch (error) {
        console.error('Failed to generate embeddings:', error);
        throw error;
    }
}

// To run this script directly, you could use a command like: node -e "require('./ai_modules/embedding_generator.ts').generateAndSaveEmbeddings()"
// This will require setting up ts-node or a similar runner in the project.
