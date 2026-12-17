import { openDb } from '../db.js';
 // CLASSE RicettaDAO
 // Questa classe gestisce tutte le interazioni con il database relative alle ricette,
 // ai commenti e ai preferiti. Utilizza pattern asincroni (async/await) per non bloccare
 // l'event loop di Node.js durante le operazioni di I/O.
 
export default class RicettaDAO {

    // READ

    // Recupera tutte le ricette, opzionalmente con un limite 
    static async getAll(limit = null) {
        const db = await openDb();
        let query = 'SELECT * FROM ricette ORDER BY id DESC';
        
        // Aggiungiamo dinamicamente il limite se richiesto
        if (limit) {
            query += ` LIMIT ${limit}`;
        }
        
        return await db.all(query);
    }

    // Filtra le ricette per una categoria specifica
    static async getByCategory(categoria) {
        const db = await openDb();
        // Parametrizzazione della query
        return await db.all('SELECT * FROM ricette WHERE categoria = ? ORDER BY id DESC', [categoria]);
    }

    // Cerca ricette nel titolo o nella categoria tramite keyword
    static async search(queryText) {
        const db = await openDb();
        // Usiamo i caratteri jolly % (LIKE) per cercare corrispondenze parziali
        // La query cerca se il testo è presente nel titolo OPPURE nella categoria
        return await db.all(
            `SELECT * FROM ricette WHERE titolo LIKE ? OR categoria LIKE ? ORDER BY id DESC`,
            [`%${queryText}%`, `%${queryText}%`]
        );
    }

    // Recupera i dettagli completi di una singola ricetta dato l'ID
    static async getById(id) {
        const db = await openDb();
        // Uniamo la tabella 'ricette' con 'utenti' per ottenere lo username dell'autore
        // in un'unica query, invece di fare due chiamate separate al DB.
        return await db.get(
            `SELECT r.*, u.username as author_username 
             FROM ricette r 
             LEFT JOIN utenti u ON r.author_id = u.id 
             WHERE r.id = ?`,
            [id]
        );
    }

    // Recupera tutte le ricette create da un autore specifico (per il Profilo)
    static async getByAuthorId(authorId) {
        const db = await openDb();
        return await db.all('SELECT * FROM ricette WHERE author_id = ? ORDER BY id DESC', [authorId]);
    }

    // GESTIONE COMMENTI

    // Recupera i commenti associati a una ricetta
    static async getComments(ricettaId) {
        const db = await openDb();
        return await db.all(
            `SELECT c.*, u.username 
             FROM commenti c 
             JOIN utenti u ON c.autore_id = u.id 
             WHERE ricetta_id = ? 
             ORDER BY created_at DESC`,
            [ricettaId]
        );
    }

    // Aggiunge un nuovo commento
    static async addComment(ricettaId, userId, testo) {
        const db = await openDb();
        return await db.run(
            'INSERT INTO commenti (ricetta_id, autore_id, testo) VALUES (?, ?, ?)', 
            [ricettaId, userId, testo]
        );
    }
   
    // Elimina un commento specifico
    static async deleteComment(id) {
        const db = await openDb();
        return await db.run('DELETE FROM commenti WHERE id = ?', [id]);
    }

    // CREAZIONE E ELIMINAZIONE RICETTE

    // Crea una nuova ricetta
    static async create(data) {
        const db = await openDb();
        // Destructuring dell'oggetto 'data' per estrarre i campi necessari
        const { titolo, categoria, ingredienti, istruzioni, immagine, author_id } = data;
        
        return await db.run(
            'INSERT INTO ricette (titolo, categoria, ingredienti, istruzioni, immagine, author_id) VALUES (?, ?, ?, ?, ?, ?)',
            [titolo, categoria, ingredienti, istruzioni, immagine, author_id]
        );
    }

    // Elimina una ricetta e pulisce i dati correlati 
    static async delete(id) {
        const db = await openDb();
        
        // Prima eliminiamo i commenti e i preferiti associati per mantenere l'integrità referenziale
        await db.run('DELETE FROM commenti WHERE ricetta_id = ?', [id]);
        await db.run('DELETE FROM preferiti WHERE ricetta_id = ?', [id]);
        
        // Infine eliminiamo la ricetta stessa
        return await db.run('DELETE FROM ricette WHERE id = ?', [id]);
    }

    // GESTIONE PREFERITI

    // Restituisce solo gli ID delle ricette preferite 
    static async getUserFavorites(userId) {
        const db = await openDb();
        const rows = await db.all('SELECT ricetta_id FROM preferiti WHERE utente_id = ?', [userId]);
        // Trasformiamo l'array di oggetti in un array semplice
        return rows.map(row => row.ricetta_id);
    }

    // Restituisce le ricette complete preferite dall'utente (per la lista nel Profilo)
    static async getUserFavoriteRecipes(userId) {
        const db = await openDb();
        return await db.all(`
            SELECT r.* FROM ricette r
            JOIN preferiti p ON r.id = p.ricetta_id
            WHERE p.utente_id = ?
        `, [userId]);
    }

    // Aggiunge una ricetta ai preferiti, evitando duplicati
    static async addFavorite(userId, ricettaId) {
        const db = await openDb();
        // Controllo preventivo se esiste già la combinazione utente-ricetta nei preferiti
        const exists = await db.get(
            'SELECT id FROM preferiti WHERE utente_id = ? AND ricetta_id = ?', 
            [userId, ricettaId]
        );
        
        if (!exists) {
            await db.run('INSERT INTO preferiti (utente_id, ricetta_id) VALUES (?, ?)', [userId, ricettaId]);
        }
    }

    // Rimuove una ricetta dai preferiti
    static async removeFavorite(userId, ricettaId) {
        const db = await openDb();
        await db.run('DELETE FROM preferiti WHERE utente_id = ? AND ricetta_id = ?', [userId, ricettaId]);
    }
}