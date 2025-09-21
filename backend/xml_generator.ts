/*
 * FacturaeIA - Backend: Facturae XML Generator
 * Generates a Facturae 3.2.2 XML string from a structured invoice object.
 */

import type { StructuredInvoice } from '../ai_modules/nl_to_invoice';

// Helper to escape XML special characters
const escapeXml = (unsafe: string) => unsafe.replace(/[<>&'"]/g, c => {
    switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case "'": return '&apos;';
        case '"': return '&quot;';
        default: return c;
    }
});

/**
 * Generates the Facturae 3.2.2 XML content.
 * @param invoice The structured invoice data.
 * @returns A string containing the complete XML file.
 */
export function generateFacturaeXml(invoice: StructuredInvoice): string {
    const issueDate = invoice.issue_date || new Date().toISOString().split('T')[0];
    const totalAmount = invoice.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0);
    const taxAmount = totalAmount * ((invoice.tax_rate || 21) / 100);
    const grossAmount = totalAmount + taxAmount;

    const itemsXml = invoice.items.map(item => `
        <InvoiceLine>
            <ItemDescription>${escapeXml(item.description)}</ItemDescription>
            <Quantity>${item.quantity}</Quantity>
            <UnitPriceWithoutTax>${item.unit_price.toFixed(2)}</UnitPriceWithoutTax>
            <TotalCost>${(item.quantity * item.unit_price).toFixed(2)}</TotalCost>
            <TaxesOutputs>
                <Tax>
                    <TaxTypeCode>01</TaxTypeCode>
                    <TaxRate>${invoice.tax_rate || 21}</TaxRate>
                    <TaxableBase>
                        <TotalAmount>${(item.quantity * item.unit_price).toFixed(2)}</TotalAmount>
                    </TaxableBase>
                    <TaxAmount>
                        <TotalAmount>${((item.quantity * item.unit_price) * ((invoice.tax_rate || 21) / 100)).toFixed(2)}</TotalAmount>
                    </TaxAmount>
                </Tax>
            </TaxesOutputs>
        </InvoiceLine>`).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<fe:Facturae xmlns:fe="http://www.facturae.es/Facturae/2014/v3.2.2/Facturae">
    <FileHeader>
        <SchemaVersion>3.2.2</SchemaVersion>
        <Modality>I</Modality>
        <InvoiceIssuerType>EM</InvoiceIssuerType>
    </FileHeader>
    <Parties>
        <SellerParty>
            <TaxIdentification>
                <PersonTypeCode>J</PersonTypeCode>
                <ResidenceTypeCode>R</ResidenceTypeCode>
                <TaxIdentificationNumber>${escapeXml(invoice.issuer?.tax_id || '')}</TaxIdentificationNumber>
            </TaxIdentification>
            <LegalEntity>
                <CorporateName>${escapeXml(invoice.issuer?.name || '')}</CorporateName>
            </LegalEntity>
        </SellerParty>
        <BuyerParty>
            <TaxIdentification>
                <PersonTypeCode>J</PersonTypeCode>
                <ResidenceTypeCode>R</ResidenceTypeCode>
                <TaxIdentificationNumber>${escapeXml(invoice.recipient?.tax_id || '')}</TaxIdentificationNumber>
            </TaxIdentification>
            <LegalEntity>
                <CorporateName>${escapeXml(invoice.recipient?.name || '')}</CorporateName>
            </LegalEntity>
        </BuyerParty>
    </Parties>
    <Invoices>
        <Invoice>
            <InvoiceHeader>
                <InvoiceNumber>${escapeXml(invoice.invoice_number || '')}</InvoiceNumber>
                <InvoiceIssueData>
                    <IssueDate>${issueDate}</IssueDate>
                    <InvoiceCurrencyCode>EUR</InvoiceCurrencyCode>
                </InvoiceIssueData>
            </InvoiceHeader>
            <InvoiceTotals>
                <TotalGrossAmount>${grossAmount.toFixed(2)}</TotalGrossAmount>
                <TotalGeneralDiscounts>0.00</TotalGeneralDiscounts>
                <TotalGeneralSurcharges>0.00</TotalGeneralSurcharges>
                <TotalGrossAmountBeforeTaxes>${totalAmount.toFixed(2)}</TotalGrossAmountBeforeTaxes>
                <TotalTaxOutputs>
                    <TaxOutput>
                        <TaxTypeCode>01</TaxTypeCode>
                        <TaxRate>${invoice.tax_rate || 21}</TaxRate>
                        <TaxableBase>
                            <TotalAmount>${totalAmount.toFixed(2)}</TotalAmount>
                        </TaxableBase>
                        <TaxAmount>
                            <TotalAmount>${taxAmount.toFixed(2)}</TotalAmount>
                        </TaxAmount>
                    </TaxOutput>
                </TotalTaxOutputs>
                <InvoiceTotal>${grossAmount.toFixed(2)}</InvoiceTotal>
            </InvoiceTotals>
            <Items>${itemsXml}
            </Items>
        </Invoice>
    </Invoices>
</fe:Facturae>`;
}
