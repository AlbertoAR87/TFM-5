'use client';

import { useState } from 'react';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export default function AssistantPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: input }),
            });

            if (!response.ok) {
                throw new Error('El servidor ha devuelto un error.');
            }

            const data = await response.json();
            const assistantMessage: Message = { role: 'assistant', content: data.answer };
            setMessages(prev => [...prev, assistantMessage]);

        } catch (error) {
            const errorMessage: Message = { role: 'assistant', content: 'Lo siento, ha ocurrido un error. Inténtalo de nuevo.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Asistente Fiscal IA</h1>
            <p className="text-gray-600 mb-6">Haz una pregunta sobre facturación electrónica en España. El asistente usará la base de conocimiento para responder.</p>
            
            <div className="flex-1 bg-white border border-gray-200 rounded-lg shadow-sm p-6 overflow-y-auto">
                <div className="space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-lg px-4 py-2 rounded-lg shadow ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="max-w-lg px-4 py-2 rounded-lg shadow bg-gray-200 text-gray-800">
                                <span className="animate-pulse">...</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <form onSubmit={handleSendMessage} className="mt-6 flex items-center">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500"
                    placeholder="¿Qué es Verifactu?"
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="ml-4 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                    Enviar
                </button>
            </form>
        </div>
    );
}
