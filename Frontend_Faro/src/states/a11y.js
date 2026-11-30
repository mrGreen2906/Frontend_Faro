// Modalità alta accessibilità: la classe "a11y" su <html> attiva accessibility.css
import { ref } from 'vue'

let saved = null
try { saved = localStorage.getItem('faro_a11y') } catch (e) {}
// Se non ha mai scelto, parte attiva solo se il sistema operativo chiede il contrasto elevato
const systemWantsContrast = window.matchMedia('(prefers-contrast: more)').matches
export const a11yOn = ref(saved === '1' || (saved === null && systemWantsContrast))

function paint() { document.documentElement.classList.toggle('a11y', a11yOn.value) }
paint()

export function setA11y(on) {
  a11yOn.value = on
  paint()
  try { localStorage.setItem('faro_a11y', on ? '1' : '0') } catch (e) {}
}
