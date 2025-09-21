import { NextResponse } from 'next/server';
import { explainValidationError } from '@/ai_modules/explain_error';
import type { ValidationError } from '@/backend/validator';

export async function POST(request: Request) {
    try {
        const error: ValidationError = await request.json();

        if (!error || !error.field || !error.message) {
            return NextResponse.json({ error: 'El objeto de error de validación es inválido' }, { status: 400 });
        }

        const explanation = await explainValidationError(error);

        return NextResponse.json({ explanation });

    } catch (error) {
        console.error('[API /explain-error] Error:', error);
        return NextResponse.json({ error: 'Error al generar la explicación.' }, { status: 500 });
    }
}
