module.exports = {
	plugins: {
		// Uniwind compiles global.css before Expo runs PostCSS. Tailwind skips it once directives are resolved.
		"@tailwindcss/postcss": { optimize: false },
	},
};
