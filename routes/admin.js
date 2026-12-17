import express from 'express';
import RicettaDAO from '../dao/RicettaDAO.js'; 
import { ensureAdmin } from '../middleware/auth.js';

const router = express.Router();

  // GESTIONE AMMINISTRATORE
  // Tutte le rotte in questo file sono protette dal middleware 'ensureAdmin'.
  // Questo garantisce che solo gli utenti con ruolo 'admin' nel database
  // possano eseguire queste azioni delicate.

 // ELIMINAZIONE COMMENTI 
 // Questa funzionalità è specifica per gli amministratori: permette di rimuovere
 // commenti inappropriati da qualsiasi ricetta.
 
router.post('/commento/:id/elimina', ensureAdmin, async (req, res, next) => {
    try {
        // Eliminazione dal Database
        // Utilizziamo il metodo specifico del DAO per i commenti.
        await RicettaDAO.deleteComment(req.params.id);
        
        req.flash('success_msg', 'Commento rimosso per violazione delle policy.');
        const previousPage = req.get('Referer') || '/';
        res.redirect(previousPage);

    } catch (err) {
        // Gestione centralizzata degli errori (server.js)
        next(err);
    }
});

export default router;