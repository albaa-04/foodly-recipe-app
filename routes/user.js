import express from 'express';
import multer from 'multer';
import RicettaDAO from '../dao/RicettaDAO.js'; 
import UtenteDAO from '../dao/UtenteDAO.js'; 
import { ensureAuth } from '../middleware/auth.js'; 

const router = express.Router();

 // CONFIGURAZIONE MULTER
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/images'),
  filename: (req, file, cb) => {
    // Aggiungiamo un timestamp al nome originale per renderlo unico
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// GESTIONE PROFILO UTENTE
// GET /profilo
// Dashboard personale dell'utente.
// Recuperiamo sia le ricette create dall'utente sia quelle che ha salvato nei preferiti.
router.get('/profilo', ensureAuth, async (req, res, next) => {
  try {
    // Recupero ricette create dall'utente
    const recipes = await RicettaDAO.getByAuthorId(req.user.id);
    
    // Recupero ricette preferite
    const favorites = await RicettaDAO.getUserFavoriteRecipes(req.user.id);
    
    res.render('profilo', { 
        titolo: 'Il mio Profilo', 
        user: req.user, 
        recipes, 
        favorites 
    });
  } catch (err) { next(err); }
});

// GET /profilo/modifica
// Mostra il form per modificare i dati personali.
router.get('/profilo/modifica', ensureAuth, (req, res) => {
    res.render('modifica-profilo', { 
        titolo: 'Modifica Profilo',
        user: req.user 
    });
});

// POST /profilo/modifica
// Aggiorna i dati nel DB e nella sessione corrente.
router.post('/profilo/modifica', ensureAuth, async (req, res, next) => {
    try {
        const { nome, cognome, email } = req.body;

        // Aggiornamento nel Database
        await UtenteDAO.update(req.user.id, { nome, cognome, email });

        // Aggiornamento manuale dell'oggetto req.user in sessione
        // per vedere le modifiche subito senza dover fare Logout/Login
        req.user.nome = nome;
        req.user.cognome = cognome;
        req.user.email = email;

        req.flash('success_msg', 'Profilo aggiornato con successo!');
        res.redirect('/profilo');
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'Errore durante l\'aggiornamento.');
        res.redirect('/profilo/modifica');
    }
});

//GESTIONE RICETTE
// GET /aggiungi-ricetta
router.get('/aggiungi-ricetta', ensureAuth, (req, res) => {
  res.render('aggiungi-ricetta', { titolo: 'Aggiungi Ricetta' });
});

// POST /aggiungi-ricetta
router.post('/aggiungi-ricetta', ensureAuth, upload.single('immagine'), async (req, res, next) => {
  try {
    const { titolo, categoria, ingredienti, istruzioni } = req.body;
    
    // Se l'utente ha caricato un file, salviamo il nome, altrimenti null
    const immagine = req.file ? req.file.filename : null;

    const nuovaRicetta = {
      titolo, 
      categoria, 
      ingredienti, 
      istruzioni, 
      immagine, 
      author_id: req.user.id 
    };

    const result = await RicettaDAO.create(nuovaRicetta);

    req.flash('success_msg', 'Ricetta aggiunta con successo!');
    // Reindirizziamo alla pagina della nuova ricetta creata 
    res.redirect('/ricetta/' + result.lastID);
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Errore durante il salvataggio.');
    res.redirect('/aggiungi-ricetta');
  }
});

// COMMENTI E PREFERITI
// Aggiunta commento
router.post('/ricetta/:id/commenta', ensureAuth, async (req, res, next) => {
  try {
    const testo = (req.body.testo || '').trim();
    if (!testo) return res.redirect('/ricetta/' + req.params.id);
    
    await RicettaDAO.addComment(req.params.id, req.user.id, testo);
    
    res.redirect('/ricetta/' + req.params.id);
  } catch (err) { next(err); }
});

// Aggiungi ai preferiti
router.post('/ricetta/:id/favorite', ensureAuth, async (req, res, next) => {
  try {
    await RicettaDAO.addFavorite(req.user.id, req.params.id);
    
    // Riporta l'utente esattamente dove si trovava 
    const referer = req.get('Referer') || '/profilo';
    res.redirect(referer);
  } catch (err) { next(err); }
});

// Rimuovi dai preferiti
router.post('/ricetta/:id/unfavorite', ensureAuth, async (req, res, next) => {
  try {
    await RicettaDAO.removeFavorite(req.user.id, req.params.id);
    if (req.body.fromProfile) {
        res.redirect('/profilo#list-favorites'); 
    } else {
        res.redirect('/ricetta/' + req.params.id);
    }
  } catch (err) { next(err); }
});


 // ELIMINAZIONE RICETTA 

router.post('/ricetta/:id/elimina', ensureAuth, async (req, res, next) => {
    try {
        const recipeId = req.params.id;

        // Fetch della ricetta per verificare la proprietà
        const ricetta = await RicettaDAO.getById(recipeId);

        if (!ricetta) {
            req.flash('error_msg', 'Ricetta non trovata.');
            return res.redirect('back');
        }
        // Definiamo chi ha il diritto di cancellare:
        //  L'autore stesso della ricetta.
        //  L'amministratore per scopi di moderazione.
        const isAuthor = ricetta.author_id == req.user.id; 
        const isAdmin = req.user.ruolo === 'admin';

        if (isAuthor || isAdmin) {
            
            // Esecuzione cancellazione
            await RicettaDAO.delete(recipeId);
            
            req.flash('success_msg', 'Ricetta eliminata con successo.');
            
            // Se l'utente era nel profilo, torna alla lista ricette.
            if (req.get('Referer') && req.get('Referer').includes('profilo')) {
                return res.redirect('/profilo#list-recipes');
            }
            // Altrimenti torna alla Home
            return res.redirect('/');

        } else {
            // Tentativo di accesso non autorizzato
            req.flash('error_msg', 'Non hai il permesso di eliminare questa ricetta.');
            return res.redirect('/ricetta/' + recipeId);
        }

    } catch (err) {
        console.error("Errore eliminazione:", err);
        next(err);
    }
});

export default router;