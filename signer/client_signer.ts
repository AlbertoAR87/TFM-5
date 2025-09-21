/*
 * FacturaeIA - Client-Side Digital Signer
 * Uses xadesjs and the Web Crypto API to sign Facturae XML in the browser.
 * NOTE: This module is intended for use in a client-side (React) component.
 */

import { Crypto } from '@peculiar/webcrypto';
import { SignedXml } from 'xadesjs';
import { Parse } from 'xadesjs/build/dist/utils';
import * as xades from 'xadesjs/build/dist/index';

const crypto = new Crypto();
xades.Application.setEngine('WebCrypto', crypto);

/**
 * Reads a P12/PFX file and extracts the private key and certificate.
 * @param p12File The user's certificate file.
 * @param password The password for the certificate.
 * @returns The private key and certificate chain.
 */
async function getCryptoKey(p12File: File, password: string) {
    const p12Buffer = await p12File.arrayBuffer();
    const p12 = new Uint8Array(p12Buffer);
    const keys = await xades.p12.getCertificates(p12, password, { crypto });

    if (!keys || keys.length === 0) {
        throw new Error('No se encontraron certificados en el archivo P12.');
    }

    // Find the signing key
    const signingKey = keys.find(key => key.privateKey);
    if (!signingKey) {
        throw new Error('No se encontró una clave privada en el certificado.');
    }

    return {
        privateKey: signingKey.privateKey,
        x509: signingKey.x509
    };
}

/**
 * Signs a Facturae XML string using the XAdES-BES standard.
 * @param xmlString The raw, unsigned Facturae XML.
 * @param certificateFile The user's .p12 or .pfx certificate file.
 * @param certificatePassword The password for the certificate.
 * @returns A promise that resolves to the signed XML string.
 */
export async function signFacturaeXml(
    xmlString: string,
    certificateFile: File,
    certificatePassword: string
): Promise<string> {
    try {
        const { privateKey, x509 } = await getCryptoKey(certificateFile, certificatePassword);

        const xmlDoc = Parse(xmlString);
        const signedXml = new SignedXml();

        await signedXml.Sign(
            { name: 'SHA-256' }, // Algorithm
            privateKey,             // Signing key
            xmlDoc,                 // XML document
            {
                references: [{ hash: 'SHA-256', transforms: ['enveloped'] }],
                productionPlace: '(not specified)',
                signerRole: 'supplier'
            }
        );

        // Add the certificate to the signature
        const keyInfo = signedXml.XmlSignature.KeyInfo;
        const x509Data = new xades.X509Data();
        x509Data.AddCertificate(x509);
        keyInfo.Add(x509Data);

        const signedXmlString = signedXml.toString();
        return signedXmlString;

    } catch (error) {
        console.error('Error signing XML:', error);
        if (error instanceof Error && error.message.includes('password')) {
            throw new Error('La contraseña del certificado es incorrecta.');
        }
        throw new Error('Se produjo un error durante la firma del documento.');
    }
}
