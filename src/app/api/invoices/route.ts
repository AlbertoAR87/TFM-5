import { NextResponse } from 'next/server';
import { getRecentInvoices } from '@/database/client';

export async function GET() {
    try {
        // Before we can get invoices, the DB needs to be initialized.
        // I will add a check here, but the user must run `npm run db:init` first.
        // In a real app, this would be handled more robustly.
        const invoices = await getRecentInvoices(100); // Get latest 100
        return NextResponse.json(invoices);
    } catch (error: any) {
        console.error('[API /invoices] Error:', error);
        // Provide a more helpful error if the table doesn't exist
        if (error.message.includes('no such table')) {
            return NextResponse.json({ error: 'La base de datos no ha sido inicializada. Ejecuta `npm run db:init`.' }, { status: 500 });
        }
        return NextResponse.json({ error: 'Error al obtener las facturas.' }, { status: 500 });
    }
}
