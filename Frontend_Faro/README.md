# Faro - frontend Vue 3

Riscrittura di GallSimbo con Vue 3 (Composition API), Vite, Vue Router, Tailwind e DaisyUI, come nelle slide "Frontend" e "Authentication".

## Avvio (Windows, PowerShell)
    npm install
    npm run dev        (apre http://localhost:5173)
    npm run build      (genera dist/)

Backend e Google si configurano in `.env` (modello: `.env.example`).

## Struttura
- `src/router/index.js`: le rotte
- `src/states/loggedUser.js`: utente collegato, salvato in localStorage
- `src/api.js`, `src/config.js`: fetch() verso il backend
- `src/i18n/`: traduzioni IT / EN / DE
- `src/components/`: BottomNav, GoogleButton, PasswordInput, ConsentBanner...
- `src/views/`: Home, Login, Register, VerifyEmail, Welcome, Soon

## Da sapere
- Google: in Google Cloud Console, "Authorized JavaScript origins" deve contenere http://localhost e http://localhost:5173
- CORS: con cookie di sessione il backend deve avere cors({ origin: 'http://localhost:5173', credentials: true })
- Link nella email di verifica: <frontend>/verify-email?token=... (funziona anche /verify-email.html)
- Tandem, Profilo, percorsi e admin non esistevano in GallSimbo: aprono "Prossimamente". I loro stili sono in src/assets/later-pages.css (non importato).
