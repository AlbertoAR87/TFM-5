/*
 * FacturaeIA - Evaluation Script
 * Tests the performance and accuracy of the core AI modules.
 * To run: `npm test`
 * IMPORTANT: This script makes live calls to the Gemini API and may incur costs.
 */

import { nlToInvoice } from '../ai_modules/nl_to_invoice';
import { validateInvoice } from '../backend/validator';
import { explainValidationError } from '../ai_modules/explain_error';
import { answerFiscalQuestion } from '../ai_modules/rag_chatbot';

console.log("--- FacturaeIA AI Evaluation Script ---\n");

async function runNlToInvoiceTest() {
    console.log("1. Testing NL→Factura Accuracy...");
    const testSample = 'Factura de 100 euros para Juan Pérez con NIF A12345678';
    try {
        const result = await nlToInvoice(testSample);
        let correctFields = 0;
        if (result.recipient?.name?.includes('Juan Pérez')) correctFields++;
        if (result.recipient?.tax_id === 'A12345678') correctFields++;
        console.log(`   => Accuracy Check: ${correctFields}/2 fields matched for the test sample.`);
    } catch (e) {
        console.log(`   => Test failed: ${e.message}`);
    }
    console.log('');
}

async function runValidatorTest() {
    console.log("2. Testing Validator Explanation...");
    const invalidInvoice = { recipient: null, issuer: null, invoice_number: null, issue_date: null, items: [], tax_rate: null, notes: null };
    const errors = validateInvoice(invalidInvoice);
    const firstError = errors[0];

    try {
        const explanation = await explainValidationError(firstError);
        console.log(`   - Validation Error: ${firstError.message}`);
        console.log(`   - AI Explanation: ${explanation}`);
        console.log(`   - Clarity Check: ${explanation.length > 20 ? 'Passed' : 'Failed'}`);
    } catch (e) {
        console.log(`   => Test failed: ${e.message}`);
    }
    console.log('');
}

async function runRagTest() {
    console.log("3. Testing RAG Chatbot Responses...");
    const question = '¿Qué es Verifactu?';
    try {
        const answer = await answerFiscalQuestion(question);
        console.log(`   - Q: ${question}`);
        console.log(`   - A: ${answer}`);
        console.log(`   - Precision Check: ${answer.includes('Verifactu') ? 'Passed' : 'Failed'}`);
    } catch (e) {
        console.log(`   => Test failed: ${e.message}`);
    }
    console.log('');
}

async function main() {
    // Note: These tests run sequentially to avoid overwhelming the API endpoint.
    await runNlToInvoiceTest();
    await runValidatorTest();
    await runRagTest();
    console.log("--- Evaluation Complete ---");
}

main();
