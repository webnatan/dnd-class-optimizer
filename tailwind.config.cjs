// Theme colors come from CSS variables in src/index.css (:root = light, .dark = dark),
// so one class like `bg-panel` works in both themes.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  darkMode: 'class',
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: v('page'),
        surface: v('surface'),
        panel: v('panel'),
        field: v('field'),
        line: v('line'),
        ink: v('ink'),
        'ink-strong': v('ink-strong'),
        muted: v('muted'),
        accent: v('accent'),
        'accent-ink': v('accent-ink'),
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
