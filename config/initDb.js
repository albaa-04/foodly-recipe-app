import { openDb } from '../db.js';

export async function initDb() {
  const db = await openDb();
  
  await db.exec('PRAGMA foreign_keys = ON;');

  // TABELLA UTENTI
  // Gestisce le credenziali e i dati anagrafici.
  // Vincoli: 'username' e 'email' sono UNIQUE per evitare duplicati nel sistema.
  // 'ruolo': Default a 'utente', ma permette futuri 'admin'.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS utenti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      ruolo TEXT NOT NULL DEFAULT 'utente',
      nome TEXT,
      cognome TEXT
    );
  `);

  // TABELLA RICETTE
  // Contiene i dati principali delle ricette.
  // Relazione: 'author_id' è una Foreign Key che punta alla tabella 'utenti'.
  // Questo crea una relazione "Uno a Molti", un utente può creare molre ricette.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS ricette (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titolo TEXT NOT NULL,
      categoria TEXT NOT NULL,
      ingredienti TEXT,
      istruzioni TEXT,
      immagine TEXT,
      author_id INTEGER,
      FOREIGN KEY (author_id) REFERENCES utenti(id)
    );
  `);

  // TABELLA COMMENTI
  // Collega un testo a una ricetta specifica e all'utente che l'ha scritto.
  // Relazioni: Doppia Foreign Key verso 'ricette' e 'utenti'.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS commenti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ricetta_id INTEGER NOT NULL,
      autore_id INTEGER NOT NULL,
      testo TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ricetta_id) REFERENCES ricette(id) ON DELETE CASCADE,
      FOREIGN KEY (autore_id) REFERENCES utenti(id)
    );
  `);

  // TABELLA PREFERITI
  // Tabella di giunzione per realizzare una relazione "Molti a Molti".
  // Un utente può avere molte ricette preferite, una ricetta può essere preferita da molti utenti.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS preferiti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      utente_id INTEGER NOT NULL,
      ricetta_id INTEGER NOT NULL,
      FOREIGN KEY (utente_id) REFERENCES utenti(id),
      FOREIGN KEY (ricetta_id) REFERENCES ricette(id) ON DELETE CASCADE
    );
  `);

  console.log(' Database inizializzato.');
}




