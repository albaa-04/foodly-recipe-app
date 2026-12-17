import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcrypt';
import UtenteDAO from '../dao/UtenteDAO.js'; 

export function initialize(passport) {
  
     // LOGIN LOCALE (Username + Password)
     // Passport usa le "strategie" per gestire i login. Qui configuriamo quella 'local'
     // che prevede l'uso di username e password salvati nel nostro database.
   
  passport.use(new LocalStrategy({ 
      usernameField: 'username',
      passwordField: 'password'  
  }, async (username, password, done) => {
    try {
      
      // RICERCA UTENTE
      // Interroghiamo il DB tramite il DAO per vedere se l'username esiste.
      const utente = await UtenteDAO.findByUsername(username);

      // Se il DAO restituisce null/undefined, l'utente non esiste.
      if (!utente) {

        return done(null, false, { message: 'Utente non trovato' });
      }

      // VERIFICA PASSWORD
      // Usiamo bcrypt.compare per verificare se la password in chiaro inserita dall'utente
      // corrisponde all'hash crittografato salvato nel database.
      const passwordCorretta = await bcrypt.compare(password, utente.password);
      
      if (!passwordCorretta) {
        return done(null, false, { message: 'Password errata' });
      }

      // SUCCESSO
      // Le credenziali sono valide. Restituiamo l'utente intero.
      return done(null, utente);

    } catch (err) {
      // Se c'è un errore tecnico, lo passiamo a Passport.
      return done(err);
    }
  }));
 
      // SERIALIZZAZIONE (Salvataggio in Sessione)
      // Quando il login ha successo, salviamo nel cookie di sessione solo l'id utente.

  passport.serializeUser((utente, done) => {
    done(null, utente.id);
  });

      // DESERIALIZZAZIONE (Recupero da Sessione)
      // Questa funzione viene eseguita a OGNI richiesta di pagina.
      // Passport legge l'ID dal cookie, chiama il Database e ricostruisce l'oggetto utente completo.
   
  passport.deserializeUser(async (id, done) => {
    try {
      // Usiamo il DAO per recuperare i dati completi dell'utente.
      const utente = await UtenteDAO.findById(id);
      
      done(null, utente);
    } catch (err) {
      done(err);
    }
  });
}