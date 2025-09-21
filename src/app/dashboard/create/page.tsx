'use client';

import { useState } from 'react';
import type { StructuredInvoice } from '@/ai_modules/nl_to_invoice';

export default function CreateInvoicePage() {
    const [text, setText] = useState('Factura para Acme Inc. (NIF A12345678) por un servicio de consultoría web por 1500 euros. Mi empresa es Tech Solutions SL con NIF B87654321.');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<StructuredInvoice | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await fetch('/api/invoice/from-nl', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            });

            if (!response.ok) {
                throw new Error('El servidor ha devuelto un error.');
            }

            const data = await response.json();
            setResult(data);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Crear Factura desde Texto</h1>
            <p className="text-gray-600 mb-6">
                Describe la factura que quieres crear en el cuadro de abajo. Incluye detalles como el cliente, los conceptos, los importes y el NIF. La IA se encargará de estructurarlo.
            </p>

            <form onSubmit={handleSubmit}>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full h-48 p-4 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 transition-shadow"
                    placeholder="Ej: Factura para Cliente Ejemplo S.L. con NIF A12345678 por desarrollo de software, 1000€ más IVA..."
                />
                <div className="text-right mt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                    >
                        {loading ? 'Procesando...' : 'Generar Factura'}
                    </button>
                </div>
            </form>

            {error && (
                <div className="mt-6 p-4 bg-red-100 text-red-700 border border-red-300 rounded-lg">
                    <strong>Error:</strong> {error}
                </div>
            )}

            {result && (
                <div className="mt-6 p-4 bg-green-100 border border-green-300 rounded-lg">
                    <h2 className="text-xl font-bold text-green-800 mb-4">Factura Estructurada</h2>
                    <pre className="bg-white p-4 rounded-md overflow-x-auto">{JSON.stringify(result, null, 2)}</pre>
                </div>
            )}
        </div>
    );
}
