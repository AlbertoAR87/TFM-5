/*
 * FacturaeIA - OCR Module: Image to Text
 * Uses Tesseract.js to extract text from an image.
 */

import { createWorker, Worker } from 'tesseract.js';

let worker: Worker | null = null;

/**
 * Initializes the Tesseract worker.
 * This can take some time on the first run as it downloads language data.
 */
async function initializeWorker(): Promise<Worker> {
    if (worker) {
        return worker;
    }

    console.log('Initializing Tesseract worker...');
    worker = await createWorker('spa'); // Load Spanish language model
    console.log('Tesseract worker initialized.');
    return worker;
}

/**
 * Extracts text from an image file.
 * @param imagePath A path or URL to the image.
 * @returns A promise that resolves to the extracted text.
 */
export async function extractTextFromImage(image: string | Buffer): Promise<string> {
    try {
        const worker = await initializeWorker();
        const { data: { text } } = await worker.recognize(image);
        return text;
    } catch (error) {
        console.error('Error during OCR processing:', error);
        throw new Error('Failed to extract text from image.');
    }
}

/**
 * Terminates the Tesseract worker to free up resources.
 * Should be called when the application or session ends.
 */
export async function terminateOcrWorker() {
    if (worker) {
        await worker.terminate();
        worker = null;
        console.log('Tesseract worker terminated.');
    }
}
