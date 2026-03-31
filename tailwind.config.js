/** @type {import('tailwindcss').Config} */
export default {
	darkMode: 'class',
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			fontFamily: {
				heading: ['Montserrat', 'sans-serif'],
				body: ['Lato', 'sans-serif']
			},
			colors: {
				navy: {
					50: '#f0f3f8',
					100: '#d9e0ed',
					200: '#b3c1db',
					300: '#8da2c9',
					400: '#5c7ab0',
					500: '#3a5a8f',
					600: '#2D4A7A',
					700: '#1B2A4A',
					800: '#142038',
					900: '#0F1829'
				},
				gold: {
					50: '#faf6ed',
					100: '#f2ebd3',
					200: '#e5d6a7',
					300: '#d4be74',
					400: '#C5A55A',
					500: '#b08d3e',
					600: '#8d7132',
					700: '#6a5525',
					800: '#473919',
					900: '#231c0c'
				},
				cream: '#F8F6F3',
				primary: '#1B2A4A',
				success: '#2D8B6F',
				warning: '#D4943A',
				danger: '#B85450'
			}
		}
	},
	plugins: []
};
