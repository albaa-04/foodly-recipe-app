import express from 'express';
import RicettaDAO from '../dao/RicettaDAO.js'; 

const router = express.Router();

// HOME PAGE
router.get('/', async (req, res, next) => {
  try {
    // Recuperiamo solo le ultime 3 ricette per la sezione "In Evidenza".
    const ricette = await RicettaDAO.getAll(3); 
    
    // Se l'URL contiene ?showLogin=true,
    // passiamo questa flag alla view per aprire automaticamente il modale di login.
    const showLogin = req.query.showLogin === 'true';
    
    res.render('index', { 
        titolo: 'Foodly - Home', 
        ricette, 
        showLogin 
    });
  } catch (err) { next(err); }
});

// GESTIONE CATEGORIE
// Visualizza tutte le ricette
// Riutilizziamo la vista 'categorie.ejs' impostando il filtro su 'Tutte'.
router.get('/categorie', async (req, res, next) => {
  try {
    const ricette = await RicettaDAO.getAll();
    res.render('categorie', { 
        titolo: 'Tutte le ricette', 
        ricette, 
        categoria: 'Tutte' 
    });
  } catch (err) { next(err); }
});

// Visualizza le ricette di una specifica categoria
router.get('/categorie/:categoria', async (req, res, next) => {
  try {
    const categoria = req.params.categoria;
    
    // Query filtrata al database
    const ricette = await RicettaDAO.getByCategory(categoria);
    
    res.render('categorie', { 
        titolo: `Ricette - ${categoria}`, 
        ricette, 
        categoria 
    });
  } catch (err) { next(err); }
});


 // PAGINA DETTAGLIO RICETTA
 
router.get('/ricetta/:id', async (req, res, next) => {
  try {
    // Recupero Dettagli Ricetta
    // Usiamo await per attendere la risposta del DB prima di procedere
    const ricetta = await RicettaDAO.getById(req.params.id);
    
    // Gestione 404 
    // Se l'ID non esiste nel DB o è invalido, mostriamo una pagina di errore dedicata
    if (!ricetta) {
        return res.status(404).render('404', { titolo: 'Ricetta non trovata' });
    }

    // Recupero Commenti associati alla ricetta
    const commenti = await RicettaDAO.getComments(req.params.id);

    // Gestione Stato "Preferiti" 
    let userFavorites = [];
    
    // Eseguiamo questa query solo se c'è un utente loggato.
    if (req.user) {
      userFavorites = await RicettaDAO.getUserFavorites(req.user.id);
    }

    res.render('ricetta', { 
        titolo: ricetta.titolo, 
        ricetta, 
        commenti, 
        userFavorites,
        // Passiamo req.user esplicitamente per gestire i bottoni "Modifica/Elimina" nella vista
        user: req.user 
    });

  } catch (err) { 
      // Passiamo l'errore al middleware di gestione errori globale (in server.js)
      next(err); 
  }
});

export default router;