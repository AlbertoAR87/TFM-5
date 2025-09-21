/*
 * FacturaeIA - OCR Module: Normalizer
 * Uses AI to clean and structure raw OCR text output.
 */

import { generateText } from '../connectors/gemini_api';
import type { StructuredInvoice } from '../ai_modules/nl_to_invoice';

/**
 * Creates a prompt to guide the Gemini model in cleaning and structuring OCR text.
 * @param text The raw text output from Tesseract OCR.
 * @returns A string containing the full prompt for the API call.
 */
function createPrompt(text: string): string {
    return `
        Eres un asistente experto en procesar tickets y facturas escaneados. Tu tarea es analizar el siguiente texto, que es el resultado de un OCR y puede contener errores, y extraer los datos de la factura en formato JSON.

        **Instrucciones:**
        1.  El texto de entrada puede estar desordenado o tener caracteres incorrectos. Ignora el texto irrelevante.
        2.  Extrae los campos clave de la factura: emisor, destinatario (si lo hay), fecha, desglose de conceptos e importes.
        3.  El formato de salida DEBE ser un objeto JSON 
        4.  Si un campo no se puede determinar a partir del texto, déjalo como 
        5.  Presta especial atención a los importes para identificar el total, la base imponible y el IVA.

        **JSON de salida esperado:**
        ```json
        {
            "recipient": { "name": "string|null", "tax_id": "string|null", "address": "string|null" },
            "issuer": { "name": "string|null", "tax_id": "string|null", "address": "string|null" },
            "invoice_number": "string|null",
            "issue_date": "YYYY-MM-DD|null",
            "items": [ { "description": "string", "quantity": "number", "unit_price": "number" } ],
            "tax_rate": "number|null",
            "notes": "string|null"
        }
        ```

        **Texto OCR a analizar:**
        "${text}"

        **JSON estructurado:**
    `;
}

/**
 * Takes raw OCR text and converts it into a structured invoice object.
 * @param ocrText The raw text output from Tesseract.
 * @returns A promise that resolves to the StructuredInvoice object.
 */
export async function normalizeOcrOutput(ocrText: string): Promise<StructuredInvoice> {
    const prompt = createPrompt(ocrText);
    
    try {
        const jsonString = await generateText(prompt);
        const cleanedJson = jsonString.replace(/```json\n|```/g, '').trim();
        const parsedData: StructuredInvoice = JSON.parse(cleanedJson);
        return parsedData;
    } catch (error) {
        console.error('Error normalizing OCR output:', error);
        throw new Error('Failed to parse structured data from OCR text.');
    }
}
