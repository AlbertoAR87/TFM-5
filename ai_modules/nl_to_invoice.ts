/*
 * FacturaeIA - AI Module: Natural Language to Invoice (NL→Factura)
 * Converts a free-text description into a structured invoice JSON object.
 */

import { generateText } from '../connectors/gemini_api';

// Define the structure for the output JSON
export interface StructuredInvoice {
    recipient: {
        name: string | null;
        tax_id: string | null;
        address: string | null;
    };
    issuer: {
        name: string | null;
        tax_id: string | null;
        address: string | null;
    };
    invoice_number: string | null;
    issue_date: string | null; // YYYY-MM-DD
    items: {
        description: string;
        quantity: number;
        unit_price: number;
    }[];
    tax_rate: number | null; // e.g., 21 for 21%
    notes: string | null;
}

/**
 * Creates a detailed prompt to guide the Gemini model in extracting invoice data.
 * @param text The user's natural language input.
 * @returns A string containing the full prompt for the API call.
 */
function createPrompt(text: string): string {
    return `
        Eres un asistente experto en facturación española. Tu tarea es extraer los datos de una factura en lenguaje natural y devolverlos en formato JSON.

        **Instrucciones:**
        1.  Analiza el siguiente texto y extrae los campos de la factura.
        2.  El formato de salida DEBE ser un objeto JSON válido, sin texto adicional antes o después.
        3.  Si un campo no se encuentra, déjalo como `null`.
        4.  Asume el IVA general español (21%) si no se especifica otro.
        5.  La fecha de la factura (`issue_date`) debe ser la fecha de hoy en formato YYYY-MM-DD si no se especifica.
        6.  Extrae el nombre del emisor y receptor, y sus NIF/CIF si están presentes.

        **JSON de salida esperado:**
        `json
        {
            "recipient": { "name": "string|null", "tax_id": "string|null", "address": "string|null" },
            "issuer": { "name": "string|null", "tax_id": "string|null", "address": "string|null" },
            "invoice_number": "string|null",
            "issue_date": "YYYY-MM-DD|null",
            "items": [ { "description": "string", "quantity": "number", "unit_price": "number" } ],
            "tax_rate": "number|null",
            "notes": "string|null"
        }
        `

        **Texto a analizar:**
        "${text}"

        **JSON extraído:**
    `;
}

/**
 * Takes a natural language string and converts it into a structured invoice object.
 * @param text The user's free-text input.
 * @returns A promise that resolves to the StructuredInvoice object.
 */
export async function nlToInvoice(text: string): Promise<StructuredInvoice> {
    const prompt = createPrompt(text);
    
    try {
        const jsonString = await generateText(prompt);
        
        // Clean the response to ensure it is valid JSON
        const cleanedJson = jsonString.replace(/```json\n|```/g, '').trim();
        
        const parsedData: StructuredInvoice = JSON.parse(cleanedJson);
        return parsedData;
    } catch (error) {
        console.error('Error converting natural language to invoice:', error);
        throw new Error('Failed to parse invoice data from text.');
    }
}
