// Segnalazioni dei cittadini. Finché il backend non ha l'endpoint restano nel browser (nessun dato personale).
const KEY = 'faro_reports_v3'
const CATEGORIES = ['lighting', 'isolated', 'harassment', 'other']

export function getReports() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch (e) { return [] }
}

export function addReport({ category, details }) {
  const list = getReports()
  list.push({
    id: 'u' + Date.now(),
    ts: new Date().toISOString(),
    category: CATEGORIES.includes(category) ? category : 'other',
    details: (details || '').trim().slice(0, 200),
    status: 'new'
  })
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch (e) {}
}
