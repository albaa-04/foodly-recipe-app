import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import session from 'express-session';
import passport from 'passport';
import flash from 'connect-flash';
import methodOverride from 'method-override';
import { initialize } from './config/passport.js'; 
import { initDb } from './config/initDb.js';

// Importazione Rotte
import publicRoutes from './routes/public.js';
import userRoutes from './routes/user.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import ricercaRoutes from './routes/ricerca.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// DATABASE (Lo avviamo subito)
initDb().catch(err => console.error("Errore DB:", err));

// CONFIGURAZIONE PASSPORT 
initialize(passport); 

// PARSING E MOTORE GRAFICO
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// SESSIONE (Memoria temporanea)
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-session-secret-change-in-production', 
  resave: false,             
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 giorno
}));

// INIZIALIZZAZIONE PASSPORT 
app.use(passport.initialize());
app.use(passport.session()); 

// FLASH MESSAGES
app.use(flash());

// MIDDLEWARE GLOBALE (Variabili per tutte le pagine)
app.use((req, res, next) => {
  res.locals.user = req.user || null;        
  res.locals.currentUser = req.user || null;
  
  // Gestione Errori (Senza bloccare)
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error'); 

  // Gestione Modale Login (Legge dall'URL ?showLogin=true)
  // Usiamo una stringa vuota se non c'è, per evitare errori
  res.locals.showLogin = req.query.showLogin === 'true'; 
  
  next();
});

// ROTTE 
app.use('/', publicRoutes);  
app.use('/', authRoutes);    
app.use('/', userRoutes);    
app.use('/', adminRoutes);   
app.use('/', ricercaRoutes); 

// GESTIONE ERRORI
app.use((req, res) => {
  res.status(404).render('404', { titolo: 'Pagina non trovata', user: req.user });
});

app.listen(PORT, () => console.log(`Server avviato su http://localhost:${PORT}`));