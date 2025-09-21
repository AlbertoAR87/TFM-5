import { NextResponse } from 'next/server';
import { answerFiscalQuestion } from '@/ai_modules/rag_chatbot';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { question } = body;

        if (!question) {
            return NextResponse.json({ error: 'La pregunta es obligatoria' }, { status: 400 });
        }

        // Note: The first run of this may be slow as it loads models.
        const answer = await answerFiscalQuestion(question);

        return NextResponse.json({ answer });

    } catch (error) {
        console.error('[API /chat] Error:', error);
        return NextResponse.json({ error: 'Error al procesar la pregunta.' }, { status: 500 });
    }
}
