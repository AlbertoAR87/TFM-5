/*
 * FacturaeIA - Database Seed Data
 * Inserts a few example invoices into the database for testing.
 */

-- Ensure we are working with a clean slate if re-seeding
DELETE FROM invoices;

-- Invoice 1: A standard tech service
INSERT INTO invoices (invoice_number, issue_date, total_amount, tax_amount, issuer_name, issuer_tax_id, recipient_name, recipient_tax_id, signature_hash, previous_invoice_hash)
VALUES (
    '2025-001', 
    '2025-09-20', 
    121.00, 
    21.00, 
    'Tech Solutions S.L.', 
    'B12345678', 
    'Cliente Final S.A.', 
    'A87654321', 
    'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5', -- Example SHA-256 hash
    NULL -- First invoice has no previous hash
);

-- Invoice 2: A consulting service, linked to the previous one
INSERT INTO invoices (invoice_number, issue_date, total_amount, tax_amount, issuer_name, issuer_tax_id, recipient_name, recipient_tax_id, signature_hash, previous_invoice_hash)
VALUES (
    '2025-002', 
    '2025-09-21', 
    605.00, 
    105.00, 
    'Tech Solutions S.L.', 
    'B12345678', 
    'Otra Empresa S.L.', 
    'B98765432', 
    'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6', -- Example SHA-256 hash
    'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5'  -- Hash of invoice '2025-001'
);
