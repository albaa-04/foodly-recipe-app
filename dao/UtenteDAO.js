import { openDb } from '../db.js';
  // CLASSE UtenteDAO
  // Gestisce le operazioni di: Create, Read, Update e Delete sulla tabella 'utenti'.

export default class UtenteDAO {

    // AUTENTICAZIONE (LOGIN) 
    // Trova un utente dato l'username.
    // Metodo utilizzato dalla "LocalStrategy" di Passport.js durante il login.

    static async findByUsername(username) {
        const db = await openDb();
        return await db.get('SELECT * FROM utenti WHERE username = ?', [username]);
    }

    // GESTIONE SESSIONE E PROFILO

    // Trova un utente dato l'ID.
    // Metodo utilizzato da:
    // 1. Passport.js (deserializeUser) per mantenere l'utente loggato tra le pagine.
    // 2. Le rotte del Profilo per mostrare i dati.

    // Selezioniamo esplicitamente solo i campi sicuri.
    // Escludiamo la colonna 'password' per evitare che l'hash finisca per sbaglio
    // nel frontend.
    static async findById(id) {
        const db = await openDb();
        return await db.get(
            'SELECT id, username, email, ruolo, nome, cognome FROM utenti WHERE id = ?', 
            [id]
        );
    }

    // REGISTRAZIONE

    // Crea un nuovo utente nel database.
    static async create(user) {
        const db = await openDb();
        const { username, email, password, nome, cognome } = user;
        
        return await db.run(
            'INSERT INTO utenti (username, email, password, nome, cognome) VALUES (?, ?, ?, ?, ?)',
            [username, email, password, nome, cognome]
        );
    }

    // MODIFICA PROFILO

    // Aggiorna i dati anagrafici dell'utente.
    static async update(id, dati) {
        const db = await openDb();
        const { nome, cognome, email } = dati;
    
        // Limitiamo l'aggiornamento solo a Nome, Cognome ed Email.
        // Non permettiamo di cambiare Username (identificativo unico) o Password 
        return await db.run(
            'UPDATE utenti SET nome = ?, cognome = ?, email = ? WHERE id = ?',
            [nome, cognome, email, id]
        );
    }
}