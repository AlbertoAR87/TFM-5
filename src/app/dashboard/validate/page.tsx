'use client';

import { useState } from 'react';
import { StructuredInvoice } from '@/ai_modules/nl_to_invoice';
import { validateInvoice, ValidationError } from '@/backend/validator';
import { signFacturaeXml } from '@/signer/client_signer';

// Mock data for demonstration. In a real app, this would come from the previous step.
const mockInvoice: StructuredInvoice = {
    recipient: { name: 'Cliente Final S.A.', tax_id: 'A87654321', address: 'Calle Falsa 123, Madrid' },
    issuer: { name: 'Tech Solutions S.L.', tax_id: 'B12345678', address: 'Avenida de la Innovación 456, Barcelona' },
    invoice_number: '2025-DEMO-001',
    issue_date: new Date().toISOString().split('T')[0],
    items: [{ description: 'Servicio de consultoría estratégica', quantity: 1, unit_price: 2500 }],
    tax_rate: 21,
    notes: 'Proyecto de transformación digital.'
};

export default function ValidatePage() {
    const [invoice, setInvoice] = useState<StructuredInvoice>(mockInvoice);
    const [errors, setErrors] = useState<ValidationError[]>([]);
    const [explanations, setExplanations] = useState<Record<string, string>>({});
    const [certFile, setCertFile] = useState<File | null>(null);
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [finalDocs, setFinalDocs] = useState<{ signedXml: string; pdfBase64: string } | null>(null);

    const handleValidate = () => {
        const validationErrors = validateInvoice(invoice);
        setErrors(validationErrors);
    };

    const handleExplainError = async (error: ValidationError) => {
        const key = error.field;
        setExplanations(prev => ({ ...prev, [key]: 'Cargando explicación...' }));
        const response = await fetch('/api/explain-error', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(error)
        });
        const data = await response.json();
        setExplanations(prev => ({ ...prev, [key]: data.explanation }));
    };

    const handleGenerateAndSign = async () => {
        if (!certFile || !password) {
            alert('Por favor, selecciona un certificado y proporciona la contraseña.');
            return;
        }
        setLoading(true);
        try {
            // 1. Generate docs and save record
            const genResponse = await fetch('/api/generate-documents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(invoice)
            });
            const { unsignedXml, pdfBase64 } = await genResponse.json();

            // 2. Sign XML on client
            const signedXml = await signFacturaeXml(unsignedXml, certFile, password);

            setFinalDocs({ signedXml, pdfBase64 });
        } catch (error: any) {
            alert(`Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const downloadFile = (content: string, fileName: string, mimeType: string) => {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">Validar y Firmar Factura</h1>
            
            {/* Invoice Data Panel */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-gray-700 mb-4">Datos de la Factura</h2>
                <pre className="bg-gray-50 p-4 rounded-md overflow-x-auto text-sm">{JSON.stringify(invoice, null, 2)}</pre>
            </div>

            {/* Validation Panel */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-gray-700 mb-4">Paso 1: Validación</h2>
                <button onClick={handleValidate} className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">Validar ahora</button>
                {errors.length > 0 && (
                    <div className="mt-4 space-y-2">
                        <h3 className="font-semibold text-red-600">Se encontraron {errors.length} errores:</h3>
                        {errors.map((err, i) => (
                            <div key={i} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p><strong>Campo:</strong> {err.field} - {err.message}</p>
                                <button onClick={() => handleExplainError(err)} className="text-sm text-blue-600 hover:underline mt-1">Explicar con IA</button>
                                {explanations[err.field] && <p className="mt-2 text-sm text-gray-700 bg-blue-50 p-2 rounded">{explanations[err.field]}</p>}
                            </div>
                        ))}
                    </div>
                )}
                {errors.length === 0 && <p className="mt-4 text-green-600 font-semibold">¡Validación completada sin errores!</p>}
            </div>

            {/* Signing Panel */}
            {errors.length === 0 && (
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-gray-700 mb-4">Paso 2: Firma Digital</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Certificado (.p12, .pfx)</label>
                            <input type="file" onChange={(e) => setCertFile(e.target.files ? e.target.files[0] : null)} accept=".p12,.pfx" className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Contraseña del Certificado</label>
                            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                        </div>
                    </div>
                    <div className="text-right mt-6">
                        <button onClick={handleGenerateAndSign} disabled={loading || !certFile || !password} className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg shadow-md hover:bg-green-700 disabled:bg-gray-400">
                            {loading ? 'Generando y Firmando...' : 'Generar y Firmar'}
                        </button>
                    </div>
                </div>
            )}

            {/* Download Panel */}
            {finalDocs && (
                <div className="bg-green-50 p-6 rounded-lg shadow-md border border-green-200">
                    <h2 className="text-xl font-bold text-green-800 mb-4">¡Documentos listos!</h2>
                    <div className="flex space-x-4">
                        <button onClick={() => downloadFile(finalDocs.signedXml, 'factura-firmada.xml', 'application/xml')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Descargar XML Firmado</button>
                        <button onClick={() => downloadFile(atob(finalDocs.pdfBase64), 'factura.pdf', 'application/pdf')} className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700">Descargar PDF</button>
                    </div>
                </div>
            )}
        </div>
    );
}
