/*
 * FacturaeIA - Invoice Validator
 * Contains business logic to validate the structure and content of an invoice object.
 */

import type { StructuredInvoice } from '../ai_modules/nl_to_invoice';

export interface ValidationError {
    field: string;
    message: string;
}

/**
 * Validates a structured invoice object against a set of business rules.
 * @param invoice The invoice data object.
 * @returns An array of validation errors. An empty array means the invoice is valid.
 */
export function validateInvoice(invoice: Partial<StructuredInvoice>): ValidationError[] {
    const errors: ValidationError[] = [];

    // Rule 1: Recipient details
    if (!invoice.recipient?.name) {
        errors.push({ field: 'recipient.name', message: 'El nombre del destinatario es obligatorio.' });
    }
    if (!invoice.recipient?.tax_id) {
        errors.push({ field: 'recipient.tax_id', message: 'El NIF/CIF del destinatario es obligatorio.' });
    }

    // Rule 2: Issuer details (can be pre-filled, but should be checked)
    if (!invoice.issuer?.name) {
        errors.push({ field: 'issuer.name', message: 'El nombre del emisor es obligatorio.' });
    }
    if (!invoice.issuer?.tax_id) {
        errors.push({ field: 'issuer.tax_id', message: 'El NIF/CIF del emisor es obligatorio.' });
    }

    // Rule 3: Core invoice fields
    if (!invoice.invoice_number) {
        errors.push({ field: 'invoice_number', message: 'El número de factura es obligatorio.' });
    }
    if (!invoice.issue_date || !/^\d{4}-\d{2}-\d{2}$/.test(invoice.issue_date)) {
        errors.push({ field: 'issue_date', message: 'La fecha de la factura es obligatoria y debe estar en formato YYYY-MM-DD.' });
    }

    // Rule 4: Invoice items
    if (!invoice.items || invoice.items.length === 0) {
        errors.push({ field: 'items', message: 'La factura debe contener al menos un concepto (item).' });
    } else {
        invoice.items.forEach((item, index) => {
            if (!item.description) {
                errors.push({ field: `items[${index}].description`, message: `La descripción del concepto ${index + 1} es obligatoria.` });
            }
            if (item.unit_price == null || isNaN(item.unit_price)) {
                errors.push({ field: `items[${index}].unit_price`, message: `El precio unitario del concepto ${index + 1} es obligatorio.` });
            }
        });
    }

    // Rule 5: Tax rate
    if (invoice.tax_rate == null || isNaN(invoice.tax_rate)) {
        errors.push({ field: 'tax_rate', message: 'El tipo de IVA (tax_rate) es obligatorio.' });
    }

    return errors;
}
