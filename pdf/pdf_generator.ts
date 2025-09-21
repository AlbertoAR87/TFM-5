/*
 * FacturaeIA - PDF Generator
 * Creates a PDF invoice with a Verifactu QR code.
 */

import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import type { StructuredInvoice } from '../ai_modules/nl_to_invoice';

/**
 * Generates the string content for the Verifactu QR code.
 * NOTE: This is a simplified representation. The official format may have more specific fields.
 * @param invoice The structured invoice data.
 * @returns The string to be encoded in the QR code.
 */
function getVerifactuQrString(invoice: StructuredInvoice): string {
    const total = invoice.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0) * (1 + (invoice.tax_rate || 21) / 100);
    return `
NIF-emisor: ${invoice.issuer?.tax_id || ''}
Num-factura: ${invoice.invoice_number || ''}
Fecha-factura: ${invoice.issue_date || ''}
Importe-total: ${total.toFixed(2)} EUR
    `.trim();
}

/**
 * Generates an invoice PDF document.
 * @param invoice The structured invoice data.
 * @returns A promise that resolves to the PDF document as a Buffer.
 */
export async function generateInvoicePdf(invoice: StructuredInvoice): Promise<Buffer> {
    const qrString = getVerifactuQrString(invoice);
    const qrCodeImage = await QRCode.toDataURL(qrString);

    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    // --- Document Header ---
    doc.fontSize(20).font('Helvetica-Bold').text('FACTURA', { align: 'right' });
    doc.fontSize(10).font('Helvetica').text(`Número: ${invoice.invoice_number || 'N/A'}`, { align: 'right' });
    doc.text(`Fecha: ${invoice.issue_date || 'N/A'}`, { align: 'right' });
    doc.moveDown(2);

    // --- Parties ---
    doc.fontSize(12).font('Helvetica-Bold').text('Emisor', { continued: true }).font('Helvetica').text('                                       Receptor');
    const partiesY = doc.y;
    doc.rect(doc.x, partiesY, 250, 80).stroke();
    doc.rect(doc.x + 300, partiesY - 15, 250, 80).stroke();
    
    const issuerX = doc.x + 5;
    const recipientX = doc.x + 305;
    const issuerY = partiesY + 5;
    const recipientY = partiesY - 10;

    doc.text(invoice.issuer?.name || '', issuerX, issuerY);
    doc.text(invoice.issuer?.tax_id || '', issuerX, issuerY + 15);
    doc.text(invoice.issuer?.address || '', issuerX, issuerY + 30);

    doc.text(invoice.recipient?.name || '', recipientX, recipientY);
    doc.text(invoice.recipient?.tax_id || '', recipientX, recipientY + 15);
    doc.text(invoice.recipient?.address || '', recipientX, recipientY + 30);
    
    doc.y = partiesY + 80;
    doc.moveDown(2);

    // --- Items Table ---
    const tableTop = doc.y;
    doc.font('Helvetica-Bold');
    doc.text('Descripción', 100, tableTop);
    doc.text('Cant.', 300, tableTop, { width: 90, align: 'right' });
    doc.text('Precio Unit.', 370, tableTop, { width: 90, align: 'right' });
    doc.text('Total', 440, tableTop, { width: 100, align: 'right' });
    doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).stroke();
    doc.font('Helvetica');
    let i = 0;
    for (const item of invoice.items) {
        const y = tableTop + 25 + (i * 25);
        doc.text(item.description, 100, y);
        doc.text(item.quantity.toString(), 300, y, { width: 90, align: 'right' });
        doc.text(`${item.unit_price.toFixed(2)} €`, 370, y, { width: 90, align: 'right' });
        doc.text(`${(item.quantity * item.unit_price).toFixed(2)} €`, 440, y, { width: 100, align: 'right' });
        i++;
    }
    doc.moveTo(50, doc.y + 15).lineTo(550, doc.y + 15).stroke();
    doc.moveDown(2);

    // --- Totals ---
    const totalBase = invoice.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0);
    const taxAmount = totalBase * ((invoice.tax_rate || 21) / 100);
    const totalFinal = totalBase + taxAmount;
    doc.text(`Base Imponible: ${totalBase.toFixed(2)} €`, { align: 'right' });
    doc.text(`IVA (${invoice.tax_rate || 21}%): ${taxAmount.toFixed(2)} €`, { align: 'right' });
    doc.font('Helvetica-Bold').text(`TOTAL: ${totalFinal.toFixed(2)} €`, { align: 'right' });
    doc.font('Helvetica');
    doc.moveDown(4);

    // --- QR Code ---
    doc.image(qrCodeImage, 50, doc.y, { width: 100 });
    doc.fontSize(8).text('Factura verificable (Verifactu)', 50, doc.y + 105);

    // --- Finalize PDF ---
    return new Promise<Buffer>((resolve) => {
        const buffers: Buffer[] = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
            resolve(Buffer.concat(buffers));
        });
        doc.end();
    });
}
