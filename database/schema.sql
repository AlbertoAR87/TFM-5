/*
 * FacturaeIA - Database Schema
 * Defines the tables for the Verifactu invoice record.
 * Compatible with SQLite and Cloudflare D1.
 */

-- Drop the table if it already exists to allow for a clean setup.
DROP TABLE IF EXISTS invoices;

-- Create the main table for storing invoice records.
CREATE TABLE invoices (
    -- Core Fields
    id INTEGER PRIMARY KEY AUTOINCREMENT, -- Unique identifier for the record
    invoice_number TEXT NOT NULL,         -- Official invoice number (e.g., '2025-001')
    issue_date TEXT NOT NULL,             -- Date of issue in ISO 8601 format (YYYY-MM-DD)
    total_amount REAL NOT NULL,           -- Total amount of the invoice (including taxes)
    tax_amount REAL NOT NULL,             -- Total tax amount

    -- Issuer (Seller) Details
    issuer_name TEXT NOT NULL,
    issuer_tax_id TEXT NOT NULL,          -- NIF/CIF of the issuer

    -- Recipient (Buyer) Details
    recipient_name TEXT NOT NULL,
    recipient_tax_id TEXT NOT NULL,       -- NIF/CIF of the recipient

    -- Verifactu Compliance Fields
    verifactu_qr_code TEXT,               -- The raw string used to generate the Verifactu QR code
    raw_xml TEXT,                         -- The full, signed Facturae XML content
    signature_hash TEXT NOT NULL,         -- A hash of the invoice data/signature to ensure integrity
    previous_invoice_hash TEXT,           -- Hash of the previous invoice record to create a chain (linking)

    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Timestamp of when the record was created
);

-- Create an index for faster lookups by invoice number
CREATE INDEX idx_invoice_number ON invoices (invoice_number);

-- Create an index for faster lookups by issue date
CREATE INDEX idx_issue_date ON invoices (issue_date);
