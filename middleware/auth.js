// MIDDLEWARE DI AUTENTICAZIONE

// Controllo Autenticazione (Login)
// Verifica se l'utente ha una sessione attiva.
export function ensureAuth(req, res, next) {

  if (req.isAuthenticated()) {
    // Se l'utente è loggato, chiamiamo next() per passare il controllo
    // alla rotta successiva.
    return next();
  }
  
  // Se non è loggato, blocchiamo la richiesta qui.
  req.flash('error_msg', 'Devi essere loggato per accedere.');
  
  // reindirizziamo alla home passando un parametro query.
  res.redirect('/?showLogin=true'); 
}

// Controllo Autorizzazione (Ruolo Admin)
export function ensureAdmin(req, res, next) {

  // Controllo a cascata:
  // 1. Deve essere autenticato.
  // 2. L'oggetto req.user deve esistere.
  // 3. Il campo 'ruolo' deve essere esattamente 'admin'.
  if (req.isAuthenticated() && req.user && req.user.ruolo === 'admin') {
    return next();
  }
  
  // Se fallisce anche solo uno dei controlli, accesso negato.
  req.flash('error_msg', 'Accesso riservato agli amministratori.');
  
  //Reindirizziamo alla home 
  res.redirect('/');
}