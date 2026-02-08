# Wheel.Log - The Wheel Strategy Tracker 🎡

> [!NOTE]
> **Status:** Beta (v0.1.0)
> **Try it:** [https://wheels.log](https://wheels.log) (Replace with your Netlify link)

A free, privacy-focused dashboard for tracking "The Wheel" options trading strategy. No login required, data stays in your browser.


## Why I Built This

 Spreadsheets are great, but tracking **adjusted cost basis** across multiple rolls, assignments, and covered calls gets messy. I wanted a visual dashboard that:
1.  **Automatically calculates the "Magic Number"** (Net Cost Basis).
2.  **Visualizes the cycle** (Put → Assigned → Call → Called Away).
3.  **Shows my true break-even** vs current stock price.

## Features

- **No Login / No Database**: All data is stored in your browser's `localStorage`.
- **Smart Tracking**: Handles the full wheel lifecycle (Selling Puts → Assignment → Covered Calls).
- **Auto-Calculations**: Instantly updates your cost basis as you collect premiums.
- **Visual Dashboard**: See your active wheels, P&L, and break-even charts.
- **CSV Import (Beta)**: Drag & drop transaction history from Schwab, Fidelity, etc.
- **PWA Support**: Installable on mobile devices.

## How it Works

### The Math
The core value proposition is the **Net Cost Basis** calculation:
```
Cost Basis = Assignment Price - (Total Premiums / Shares Per Contract)
```
Every time you sell a put or a call, your cost basis decreases. The goal is to get it to $0 ("Free Stock").

### The Loop
1.  **Sell Cash-Secured Puts** (Collect Premium)
2.  **Get Assigned** (Buy 100 Shares)
3.  **Sell Covered Calls** (Collect Premium)
4.  **Shares Called Away** (Profit)

## Development

Built with modern web tech:
- **React 19**
- **Vite 5**
- **Tailwind CSS 3**
- **Recharts**
- **Lucide Icons**

### Running Locally

```bash
# Clone the repo
git clone https://github.com/yourusername/wheels.log.git

# Install dependencies
npm install

# Setup API Key (Required for live prices)
# 1. Get a free API key from https://finnhub.io/
# 2. Create .env file
cp .env.example .env
# 3. Add your key to .env
# VITE_FINNHUB_API_KEY=your_key_here

# Start dev server
npm run dev
```

### Building for Production

```bash
npm run build
```

## Contributing

This is a hobby project, but contributions are welcome!
1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.

## Acknowledgments

- r/thetagang for the strategy discussions
- [Finnhub](https://finnhub.io) for stock data
