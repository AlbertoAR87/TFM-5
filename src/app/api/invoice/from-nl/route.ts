import { NextResponse } from 'next/server';
import { nlToInvoice } from '@/ai_modules/nl_to_invoice';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { text } = body;

        if (!text) {
            return NextResponse.json({ error: 'El texto es obligatorio' }, { status: 400 });
        }

        const structuredInvoice = await nlToInvoice(text);

        return NextResponse.json(structuredInvoice);

    } catch (error) {
        console.error('[API /invoice/from-nl] Error:', error);
        return NextResponse.json({ error: 'Error al procesar la solicitud.' }, { status: 500 });
    }
}
