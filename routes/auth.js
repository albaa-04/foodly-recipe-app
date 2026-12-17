import express from 'express';
import passport from 'passport';
import bcrypt from 'bcrypt';
import UtenteDAO from '../dao/UtenteDAO.js';

const router = express.Router();

// GESTIONE REGISTRAZIONE
// GET /registrazione
// Mostra il form di registrazione.
// Passiamo variabili vuote per evitare errori 'undefined' nel template EJS 
// nel caso in cui la pagina venga caricata per la prima volta.
router.get('/registrazione', (req, res) => {
  res.render('registrazione', { 
    titolo: 'Registrazione', 
    errors: [],
    nome: '',     
    cognome: '', 
    username: '',
    email: ''
  });
});

// POST /registrazione
// Gestisce l'invio dei dati del form, la validazione e la creazione dell'utente nel DB.
router.post('/registrazione', async (req, res) => {
  const { nome, cognome, username, email, password, conferma } = req.body;
  let errors = [];

  // VALIDAZIONE BASE
  // Verifica che tutti i campi obbligatori siano presenti
  if (!nome || !cognome || !username || !email || !password || !conferma) {
    errors.push({ msg: 'Compila tutti i campi.' });
  }

  // VALIDAZIONE PASSWORD
  // Controllo corrispondenza tra password e conferma
  if (password !== conferma) {
      errors.push({ msg: 'Le password non coincidono.' });
  }

  // Controllo Complessità
  // Requisito: Almeno 8 caratteri, 1 maiuscola, 1 minuscola, 1 numero, 1 simbolo.
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;
  
  if (!passwordRegex.test(password)) {
    errors.push({ msg: 'La password deve avere almeno 8 caratteri, una maiuscola, una minuscola, un numero e un simbolo.' });
  }

  // GESTIONE ERRORI DI VALIDAZIONE
  // Se ci sono errori, non procediamo col DB.
  // Ricarichiamo la pagina mantenendo i dati inseriti dall'utente.
  if (errors.length > 0) {
    return res.render('registrazione', { 
        titolo: 'Registrazione', 
        errors, 
        nome, cognome, username, email 
    });
  }

  try {
    // VERIFICA ESISTENZA UTENTE 
    // Controlliamo nel DB se l'username è già occupato
    const userExists = await UtenteDAO.findByUsername(username);
    
    if (userExists) {
      return res.render('registrazione', { 
          titolo: 'Registrazione', 
          errors: [{msg: 'Username già in uso.'}], 
          nome, cognome, username, email 
      });
    }

    // HASHING DELLA PASSWORD, non salviamo mai la password in chiaro nel database.
    const hashedPassword = await bcrypt.hash(password, 10);

    // CREAZIONE UTENTE
    // Salvataggio nel database tramite DAO
    await UtenteDAO.create({ 
        nome, 
        cognome, 
        username, 
        email, 
        password: hashedPassword 
    });

    // Successo: Flash message e redirect al login 
    req.flash('success_msg', 'Registrazione completata! Ora puoi accedere.');
    res.redirect('/?showLogin=true');

  } catch (err) {
    console.error("Errore registrazione:", err);
    // In caso di errore del server , avvisiamo l'utente
    req.flash('error_msg', 'Errore interno durante la registrazione.');
    res.redirect('/registrazione');
  }
});

// GESTIONE LOGIN
// POST /login

router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    
    // Errore tecnico 
    if (err) { return next(err); }
    
    // Autenticazione fallita (Utente non trovato o password errata)
    // 'info.message' contiene il messaggio generato dalla LocalStrategy in config/passport.js
    if (!user) {
      req.flash('error_msg', info ? info.message : 'Credenziali errate.');
      return res.redirect('/?showLogin=true'); // Riapre il modale di login in home
    }

    //  Autenticazione riuscita: Creazione della sessione
    req.logIn(user, (err) => {
      if (err) { return next(err); }
      // Redirect al profilo utente
      return res.redirect('/profilo');
    });

  })(req, res, next);
});

// GESTIONE LOGOUT
// POST /logout
// Chiude la sessione corrente e rimuove il cookie utente.
router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    // Dopo il logout, rimandiamo l'utente alla home page pubblica
    res.redirect('/'); 
  });
});

export default router;