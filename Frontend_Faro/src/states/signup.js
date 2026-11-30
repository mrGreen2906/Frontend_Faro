// Piccole cose da ricordare durante la registrazione: email in attesa di verifica e consensi
const EMAIL_KEY = 'faro_pending_email'
const LOC_KEY = 'faro_location_consent'
const TANDEM_KEY = 'faro_tandem_consent'

export function getPendingEmail() { try { return localStorage.getItem(EMAIL_KEY) || '' } catch (e) { return '' } }
export function setPendingEmail(email) { try { if (email) localStorage.setItem(EMAIL_KEY, email) } catch (e) {} }

// Consensi dati nel banner (l'API non ha ancora campi per questo: restano nel browser)
export function setConsents(c) {
  try {
    localStorage.setItem(LOC_KEY, c.location ? '1' : '0')
    localStorage.setItem(TANDEM_KEY, c.tandem ? '1' : '0')
  } catch (e) {}
}
