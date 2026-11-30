import daisyui from 'daisyui'

// Palette e ombre del brand Faro (prima erano in js/tailwind-config.js)
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        faro: {
          bg: '#050a15', card: '#0b1326', cardBorder: 'rgba(255, 255, 255, 0.12)',
          input: '#0e1830', accent: '#00f0ff', blue: '#0066ff',
          red: '#ff3b5c', green: '#00e676', orange: '#ff9100'
        }
      },
      boxShadow: {
        glowBlue: '0 0 25px rgba(0, 240, 255, 0.45)',
        glowRed: '0 0 20px rgba(255, 59, 92, 0.5)',
        panelShadow: '0 20px 50px rgba(0, 0, 0, 0.75)'
      }
    }
  },
  plugins: [daisyui],
  daisyui: { themes: ['dark'] }
}
