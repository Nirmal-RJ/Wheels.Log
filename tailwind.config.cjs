/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Professional dark theme
                primary: '#0d1117',
                secondary: '#161b22',
                tertiary: '#21262d',
                border: '#30363d',
                'text-primary': '#e6edf3',
                'text-secondary': '#8b949e',
                // Financial colors
                profit: '#3fb950',
                loss: '#f85149',
                neutral: '#d29922',
                action: '#58a6ff',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
