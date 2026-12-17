import express from 'express';
import RicettaDAO from '../dao/RicettaDAO.js'; 

const router = express.Router();
 // GESTIONE RICERCA
 // Permette agli utenti di cercare ricette per titolo o categoria.
 
router.get('/ricerca', async (req, res, next) => {

  try {
    // Recuperiamo il parametro 'q' dalla query string.
    // Usiamo .trim() per rimuovere spazi vuoti accidentali all'inizio o alla fine.
    const query = (req.query.q || '').trim();
    
    // Impediamo ricerche troppo corte che:
    //  Restituirebbero troppi risultati poco pertinenti.
    const minLength = 3;

    if (!query || query.length < minLength) {
        // Se la ricerca non è valida, renderizziamo la pagina vuota
        // ma con un messaggio di aiuto per l'utente.
        return res.render('ricerca', { 
            titolo: 'Ricerca', 
            query, 
            ricette: [], // Nessun risultato
            
        });
    }

    // Se l'input è valido, chiamiamo il DAO per eseguire la query SQL 
    const ricette = await RicettaDAO.search(query);
    
    // RISULTATI 
    res.render('ricerca', { 
        titolo: `Risultati per "${query}"`, 
        query,    
        ricette 
    });

  } catch (err) { 
      next(err); 
  }
});

export default router;