import { NextResponse } from 'next/server';
import { generateFacturaeXml } from '@/backend/xml_generator';
import { generateInvoicePdf } from '@/pdf/pdf_generator';
import { saveInvoice, getRecentInvoices } from '@/database/client';
import type { StructuredInvoice } from '@/ai_modules/nl_to_invoice';
import { createHash } from 'crypto';

export async function POST(request: Request) {
    try {
        const invoiceData: StructuredInvoice = await request.json();

        // 1. Generate Unsigned XML
        const unsignedXml = generateFacturaeXml(invoiceData);

        // 2. Generate PDF
        const pdfBuffer = await generateInvoicePdf(invoiceData);

        // 3. Prepare data for saving (create hashes)
        const signaturePlaceholder = createHash('sha256').update(unsignedXml).digest('hex');
        const recentInvoices = await getRecentInvoices(1);
        const previousInvoiceHash = recentInvoices.length > 0 ? createHash('sha256').update(JSON.stringify(recentInvoices[0])).digest('hex') : null;

        const dbRecord = {
            ...invoiceData,
            issuer_name: invoiceData.issuer?.name,
            issuer_tax_id: invoiceData.issuer?.tax_id,
            recipient_name: invoiceData.recipient?.name,
            recipient_tax_id: invoiceData.recipient?.tax_id,
            total_amount: invoiceData.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0) * (1 + (invoiceData.tax_rate || 21) / 100),
            tax_amount: invoiceData.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0) * ((invoiceData.tax_rate || 21) / 100),
            signature_hash: signaturePlaceholder, // This is a placeholder hash of the unsigned data
            previous_invoice_hash: previousInvoiceHash,
        };

        // 4. Save to Database
        await saveInvoice(dbRecord);

        // 5. Return documents to client
        return NextResponse.json({
            unsignedXml,
            pdfBase64: pdfBuffer.toString('base64'),
        });

    } catch (error) {
        console.error('[API /generate-documents] Error:', error);
        return NextResponse.json({ error: 'Error al generar los documentos.' }, { status: 500 });
    }
}
