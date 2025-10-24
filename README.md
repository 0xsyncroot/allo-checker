# Allora Points Checker

A Next.js application to check Allora points for multiple wallets simultaneously.

## Features

- Check points for multiple wallets (EVM or Allora addresses)
- Concurrent processing (5 wallets at a time)
- Clean, modern UI with TailwindCSS
- Campaign points breakdown
- Leaderboard stats display

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Enter wallet addresses (one per line)
   - EVM addresses: `0x...`
   - Allora addresses: `allo...`
2. Click "Check Points"
3. View results with campaign points breakdown

## Tech Stack

- Next.js 15
- TypeScript
- TailwindCSS
- Upshot API integration
