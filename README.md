# FacturaeIA: AI-Powered Electronic Invoicing SaaS

FacturaeIA is a micro-SaaS application designed to simplify electronic invoicing in Spain. It leverages Artificial Intelligence to automate data entry, validate invoices, detect anomalies, and provide fiscal assistance, all while ensuring compliance with Spanish regulations like Facturae and Verifactu.

## ✨ Features

- **Natural Language Invoicing**: Create invoices by simply describing them in plain text.
- **File Import**: Import invoice data from Excel/CSV files.
- **Facturae XML Generation**: Generate official Facturae 3.2.2 XML files.
- **Verifactu-compliant PDFs**: Create professional PDF invoices with embedded QR codes.
- **Client-Side Digital Signature**: Sign invoices securely in the browser using a local FNMT certificate (XAdES-BES).
- **Verifactu Record**: Maintain a local, tamper-proof record of all issued invoices using SQLite/D1.
- **AI-Powered Modules**:
    1.  **NL→Invoice**: Converts free-text descriptions into structured invoice data.
    2.  **AI Validator**: Explains validation errors in plain language.
    3.  **Anomaly Detection**: Flags unusual patterns in your invoicing data.
    4.  **Fiscal RAG Chatbot**: Answers tax and invoicing questions based on AEAT documentation.
    5.  **OCR Ingestion**: Extracts data from scanned tickets or PDF invoices.
- **Subscription Management**: Integrated with Lemon Squeezy for easy subscription and payment handling.

## 🚀 Tech Stack

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (local development) & Cloudflare D1 (production)
- **Digital Signature**: `xadesjs`
- **PDF/QR Generation**: `pdfkit`, `qrcode`
- **AI**:
    - Google Gemini API (for generative tasks)
    - `transformers.js` (for local embeddings)
    - `Tesseract.js` (for OCR)
- **Deployment**: Cloudflare Pages & Workers

## 📂 Folder Structure

```
/
├── src/app/              # Next.js App Router pages (UI)
├── backend/              # Backend logic, API handlers
├── ai_modules/           # AI prompts, Gemini API connectors, RAG logic
├── ocr/                  # Tesseract.js OCR processing
├── signer/               # Client-side digital signature logic
├── pdf/                  # PDF generation templates
├── database/             # SQLite schema, seeds, and D1 client
├── connectors/           # Connectors for external services (Lemon Squeezy, Gemini)
├── tests/                # Unit and end-to-end tests
├── public/               # Static assets
└── README.md             # This file
```

## ⚙️ Installation & Setup

### 1. Prerequisites

- Node.js (v18.0 or later)
- npm
- A code editor (e.g., VS Code)
- A Spanish FNMT digital certificate (.p12 or .pfx file) for testing signatures.

### 2. Clone the Repository

```bash
# This project is generated locally, so you can just navigate to the directory.
cd C:\Users\alber\facturaeia
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a file named `.env.local` in the root of the project (`C:/Users/alber/facturaeia/.env.local`) and add the following variables.

```env
# Gemini API Key (for AI features)
# Get one from Google AI Studio: https://aistudio.google.com/
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# Lemon Squeezy Configuration (for payments)
LEMONSQUEEZY_API_KEY="YOUR_LEMONSQUEEZY_API_KEY"
LEMONSQUEEZY_STORE_ID="YOUR_LEMONSQUEEZY_STORE_ID"

# Cloudflare D1 (for production)
# These values are typically set in the Cloudflare dashboard, not locally.
CLOUDFLARE_ACCOUNT_ID="YOUR_CLOUDFLARE_ACCOUNT_ID"
CLOUDFLARE_API_TOKEN="YOUR_CLOUDFLARE_API_TOKEN"
D1_DATABASE_ID="YOUR_D1_DATABASE_ID"
```

### 5. Initialize the Database

For local development, the application uses a SQLite database.

```bash
# This command will create the database file and run the initial schema.
# (A script for this will be provided in the database/ folder)
npm run db:init
```

## ▶️ Running the Application

Once the installation and configuration are complete, you can run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## ☁️ Deployment

This application is designed to be deployed on the Cloudflare ecosystem.

1.  **Deploy Frontend**: Push your code to a GitHub repository and connect it to **Cloudflare Pages**. Configure the build command as `npm run build` and the output directory as `.next`.
2.  **Deploy Database**: Create a **Cloudflare D1** database and bind it to your Pages project. Update the environment variables in the Cloudflare dashboard with your D1 credentials.
3.  **Deploy Workers**: Some backend logic, especially API routes that connect to D1, will run as **Cloudflare Workers**, which are automatically managed by Next.js when deployed on Cloudflare Pages.

## 🧪 Running Tests

The project includes a test suite to ensure the reliability of the core features.

```bash
npm test
```

This will run a script that evaluates the accuracy of the AI modules, including:
- **NL→Factura Accuracy**: Measures the percentage of correctly parsed fields from free-text descriptions.
- **Validator Explanation Quality**: Assesses the clarity and length of AI-generated explanations for validation errors.
- **RAG Chatbot Precision**: Evaluates the relevance of the chatbot's answers to fiscal questions.