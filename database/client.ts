/*
 * FacturaeIA - Database Client
 * Provides an interface for querying the local SQLite database.
 */

import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import type { Database } from 'sqlite';

// Path to the SQLite database file
const DB_PATH = './database/local.db';

let db: Database | null = null;

/**
 * Opens a connection to the SQLite database.
 * @returns A promise that resolves to the database instance.
 */
async function getDbConnection() {
    if (db) {
        return db;
    }
    db = await open({
        filename: DB_PATH,
        driver: sqlite3.Database
    });
    return db;
}

// Define an interface for the invoice structure in the database
export interface InvoiceRecord {
    id: number;
    invoice_number: string;
    issue_date: string;
    total_amount: number;
    // Add other fields from schema.sql as needed
}

/**
 * Fetches the last N invoices from the database.
 * @param limit The number of recent invoices to retrieve.
 * @returns A promise that resolves to an array of invoice records.
 */
export async function getRecentInvoices(limit: number = 50): Promise<InvoiceRecord[]> {
    const db = await getDbConnection();
    const invoices = await db.all<InvoiceRecord[]>('SELECT id, invoice_number, issue_date, total_amount FROM invoices ORDER BY issue_date DESC LIMIT ?', limit);
    return invoices;
}

/**
 * Inserts a new invoice record into the database.
 * @param invoice The invoice data to insert.
 * @returns A promise that resolves when the operation is complete.
 */
export async function saveInvoice(invoice: any): Promise<void> {
    const db = await getDbConnection();
    await db.run(
        'INSERT INTO invoices (invoice_number, issue_date, total_amount, tax_amount, issuer_name, issuer_tax_id, recipient_name, recipient_tax_id, signature_hash, previous_invoice_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        invoice.invoice_number,
        invoice.issue_date,
        invoice.total_amount,
        invoice.tax_amount,
        invoice.issuer_name,
        invoice.issuer_tax_id,
        invoice.recipient_name,
        invoice.recipient_tax_id,
        invoice.signature_hash,
        invoice.previous_invoice_hash
    );
}
