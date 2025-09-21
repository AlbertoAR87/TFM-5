import Link from 'next/link';
import React from 'react';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const navItems = [
        { name: 'Crear Factura', href: '/dashboard/create' },
        { name: 'Validar y Firmar', href: '/dashboard/validate' },
        { name: 'Registro Verifactu', href: '/dashboard/records' },
        { name: 'Asistente IA', href: '/dashboard/assistant' },
    ];

    return (
        <div className="flex h-screen bg-gray-100">
            <aside className="w-64 bg-white shadow-md">
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-gray-800">FacturaeIA</h1>
                </div>
                <nav className="mt-6">
                    <ul>
                        {navItems.map(item => (
                            <li key={item.name}>
                                <Link href={item.href}>
                                    <p className="block px-6 py-3 text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors duration-200">
                                        {item.name}
                                    </p>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
