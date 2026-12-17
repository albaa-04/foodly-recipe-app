import { initDb } from './config/initDb.js';
import { openDb } from './db.js';
import bcrypt from 'bcrypt';

async function seed() {
  await initDb();
  const db = await openDb();

  console.log('Inizio popolamento database...');

  // PULIZIA DELLE TABELLE
  // Ordine fondamentale: eliminiamo prima le tabelle che hanno Foreign Keys (figli)
  // e poi le tabelle principali (genitori), per non violare i vincoli di integrità.
  await db.exec('DELETE FROM preferiti');
  await db.exec('DELETE FROM commenti');
  await db.exec('DELETE FROM ricette');
  await db.exec('DELETE FROM utenti');
  
  // Resettiamo l'autoincrement 
  await db.exec('DELETE FROM sqlite_sequence');

  // CREAZIONE UTENTI
  // Simuliamo un hashing reale della password come avviene nella rotta di registrazione
  const passwordHash = await bcrypt.hash('Password123!', 10);
  
  const utenti = [
    { username: 'chefAdmin', email: 'admin@example.com', password: passwordHash, ruolo: 'admin', nome: 'Super', cognome: 'Admin' },
    { username: 'gino_cucina', email: 'gino@example.com', password: passwordHash, ruolo: 'utente', nome: 'Gino', cognome: 'Esposito' },
    { username: 'mario_rossi', email: 'mario@example.com', password: passwordHash, ruolo: 'utente', nome: 'Mario', cognome: 'Rossi' },
    { username: 'sofiacook', email: 'sofia@example.com', password: passwordHash, ruolo: 'utente', nome: 'Sofia', cognome: 'Bianchi' },
    { username: 'gastro_nic', email: 'nicola@example.com', password: passwordHash, ruolo: 'utente', nome: 'Nicola', cognome: 'Galli' },
    { username: 'dolce_giulia', email: 'giulia@example.com', password: passwordHash, ruolo: 'utente', nome: 'Giulia', cognome: 'Ricci' },
    { username: 'laura_pasta', email: 'laura@example.com', password: passwordHash, ruolo: 'utente', nome: 'Laura', cognome: 'Ferrari' },
    { username: 'davide_bbq', email: 'davide@example.com', password: passwordHash, ruolo: 'utente', nome: 'Davide', cognome: 'Marino' },
    { username: 'martina_veggie', email: 'martina@example.com', password: passwordHash, ruolo: 'utente', nome: 'Martina', cognome: 'Greco' },
    { username: 'andrea_homecook', email: 'andrea@example.com', password: passwordHash, ruolo: 'utente', nome: 'Andrea', cognome: 'Bruno' },
    { username: 'chiara_dolci', email: 'chiara@example.com', password: passwordHash, ruolo: 'utente', nome: 'Chiara', cognome: 'Lombardi' }
  ];

  // Inserimento Utenti
  for (const u of utenti) {
    await db.run(
      'INSERT INTO utenti (username, email, password, ruolo, nome, cognome) VALUES (?, ?, ?, ?, ?, ?)', 
      [u.username, u.email, u.password, u.ruolo, u.nome, u.cognome]
    );
  }

  // MAPPARE GLI ID UTENTI 
  // Recuperiamo gli utenti appena creati per avere i loro VERI ID (generati dal DB).
  // Per collegare correttamente le ricette agli autori.
  const utentiDb = await db.all('SELECT id, username FROM utenti');
  const getId = (name) => {
    const user = utentiDb.find(u => u.username === name);
    return user ? user.id : null;
  };

  // CREAZIONE RICETTE
  const ricette = [
    {
      titolo: "Tiramisù Classico",
      categoria: "Dolce",
      ingredienti: "Savoiardi 200 g, mascarpone 250 g, caffè 200 ml, zucchero 80 g, cacao amaro q.b., uova 3",
      istruzioni: `1. Prepara il caffè e lascialo raffreddare.\n2. Separa tuorli e albumi. Monta i tuorli con lo zucchero, poi aggiungi il mascarpone.\n3. Monta a neve gli albumi e incorporali delicatamente al composto.\n4. Inzuppa i savoiardi nel caffè e disponili in una pirofila.\n5. Copri con crema al mascarpone e ripeti gli strati.\n6. Spolvera con cacao amaro e lascia riposare in frigo per 2 ore.`,
      immagine: "tiramisu.jpg",
      author_id: getId('mario_rossi')
    },
    {
      titolo: "Pasta al Pesto Genovese",
      categoria: "Primo",
      ingredienti: "400 g pasta, 50 g basilico, 30 g pinoli, 1 aglio, 70 g Parmigiano, 30 g Pecorino, 100 ml olio evo, sale q.b.",
      istruzioni: `1. Lava e asciuga bene le foglie di basilico.\n2. Unisci basilico, pinoli e aglio e trita.\n3. Aggiungi formaggi e olio a filo.\n4. Cuoci la pasta e condisci a freddo.`,
      immagine: "card1.jpg",
      author_id: getId('sofiacook')
    },
    {
      titolo: "Lasagne alla Bolognese",
      categoria: "Primo",
      ingredienti: "Sfoglie di pasta, ragù, besciamella, Parmigiano, mozzarella",
      istruzioni: `1. Prepara il ragù.\n2. Prepara la besciamella.\n3. Alterna strati di pasta, ragù e besciamella.\n4. Inforna a 180°C per 30 min.`,
      immagine: "lasagna.jpg",
      author_id: getId('mario_rossi')
    },
    {
        titolo: "Pollo al Curry",
        categoria: "Secondo",
        ingredienti: "500 g petto di pollo, cipolla, curry, panna, olio, sale, pepe",
        istruzioni: `1. Taglia il pollo a cubetti.\n2. Soffriggi cipolla.\n3. Rosola il pollo, aggiungi curry e panna.\n4. Servi con riso.`,
        immagine: "pollo_curry.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Risotto ai Funghi Porcini",
        categoria: "Primo",
        ingredienti: "Riso Carnaroli 320 g, funghi porcini 200 g, brodo, burro, vino bianco",
        istruzioni: `1. Soffriggi aglio e funghi.\n2. Tosta il riso e sfuma con vino.\n3. Cuoci con brodo.\n4. Manteca con burro.`,
        immagine: "risotto_funghi.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Brownies al Cioccolato",
        categoria: "Dolce",
        ingredienti: "Burro, cioccolato fondente, zucchero, uova, farina, cacao",
        istruzioni: `1. Sciogli burro e cioccolato.\n2. Unisci zucchero e uova.\n3. Aggiungi farina e cacao.\n4. Cuoci a 180°C per 25 min.`,
        immagine: "brownies.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Cheesecake ai Frutti di Bosco",
        categoria: "Dolce",
        ingredienti: "Biscotti, burro, formaggio spalmabile, zucchero, panna, frutti di bosco",
        istruzioni: `1. Base di biscotti e burro.\n2. Crema di formaggio e panna.\n3. Frigo per 4 ore.\n4. Decora con frutta.`,
        immagine: "cheesecake.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Risotto alla Barbabietola",
        categoria: "Primo",
        ingredienti: "Riso, barbabietole, brodo, burro, parmigiano",
        istruzioni: `1. Tosta il riso.\n2. Cuoci con brodo.\n3. Aggiungi crema di barbabietole.\n4. Manteca.`,
        immagine: "risotto_barbabietola.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Torta al Limone Soffice",
        categoria: "Dolce",
        ingredienti: "Farina, zucchero, uova, limone, burro, lievito",
        istruzioni: `1. Monta uova e zucchero.\n2. Aggiungi burro e limone.\n3. Incorpora farina.\n4. Cuoci a 180°C per 40 min.`,
        immagine: "card3.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Bruschetta al Pomodoro",
        categoria: "Antipasto",
        ingredienti: "Pane, pomodori, aglio, basilico, olio",
        istruzioni: `1. Tosta il pane.\n2. Condisci i pomodori.\n3. Assembla e servi.`,
        immagine: "bruschette.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Pollo alla Griglia con Spezie",
        categoria: "Secondo",
        ingredienti: "Pollo, olio, paprika, pepe, rosmarino",
        istruzioni: `1. Marina il pollo.\n2. Griglia 6 min per lato.\n3. Servi caldo.`,
        immagine: "pollo.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Cinnamon Rolls",
        categoria: "Dolce",
        ingredienti: "Farina, latte, burro, zucchero, cannella",
        istruzioni: `1. Impasta e fai lievitare.\n2. Stendi e farcisci con cannella.\n3. Arrotola, taglia e cuoci.`,
        immagine: "Cinnamon_rolls.jpg",
        author_id: getId('chiara_dolci')
    },
    {
        titolo: "Pizza Margherita",
        categoria: "Primo",
        ingredienti: "Farina, acqua, lievito, pomodoro, mozzarella",
        istruzioni: `1. Impasta e fai lievitare.\n2. Stendi e condisci.\n3. Cuoci a 250°C.`,
        immagine: "pizza.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Torta di Mele",
        categoria: "Dolce",
        ingredienti: "Farina, zucchero, uova, mele, lievito",
        istruzioni: `1. Monta uova e zucchero.\n2. Unisci ingredienti secchi.\n3. Aggiungi mele.\n4. Cuoci a 180°C.`,
        immagine: "torta_mele.jpg",
        author_id: getId('dolce_giulia')
    },
    {
        titolo: "Baci di Dama",
        categoria: "Dolce",
        ingredienti: "Farina, burro, zucchero, nocciole, cioccolato",
        istruzioni: `1. Impasta tutto.\n2. Fai palline e cuoci.\n3. Unisci con cioccolato.`,
        immagine: "baci_di_dama.jpg",
        author_id: getId('chiara_dolci')
    },
    {
        titolo: "Pasta Zucca e Guanciale",
        categoria: "Primo",
        ingredienti: "Pasta, zucca, guanciale, cipolla",
        istruzioni: `1. Rosola guanciale.\n2. Cuoci zucca.\n3. Unisci tutto alla pasta.`,
        immagine: "pasta_zucca.jpg",
        author_id: getId('gastro_nic')
    },
    {
        titolo: "Spaghetti alla Carbonara",
        categoria: "Primo",
        ingredienti: "Spaghetti, guanciale, uova, pecorino, pepe",
        istruzioni: `1. Rosola guanciale.\n2. Crea crema di uova e pecorino.\n3. Unisci a fuoco spento.`,
        immagine: "carbonara.jpg",
        author_id: getId('davide_bbq')
    },
    {
        titolo: "Bucatini all’Amatriciana",
        categoria: "Primo",
        ingredienti: "Bucatini, guanciale, pomodoro, pecorino",
        istruzioni: `1. Rosola guanciale.\n2. Cuoci col pomodoro.\n3. Condisci la pasta.`,
        immagine: "amatriciana.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Gamberetti in Salsa Rosa",
        categoria: "Antipasto",
        ingredienti: "Gamberetti, maionese, ketchup, panna",
        istruzioni: `1. Fai la salsa rosa.\n2. Unisci i gamberetti.\n3. Servi freddo.`,
        immagine: "gamberetti_rosa.jpg",
        author_id: getId('dolce_giulia')
    },
    {
        titolo: "Polpette di Melanzane",
        categoria: "Antipasto",
        ingredienti: "Melanzane, pane, uova, parmigiano",
        istruzioni: `1. Cuoci melanzane.\n2. Impasta con resto ingredienti.\n3. Friggi polpette.`,
        immagine: "polpette_melanzane.jpg",
        author_id: getId('davide_bbq')
    },
    {
        titolo: "Involtini di Zucchine",
        categoria: "Antipasto",
        ingredienti: "Zucchine, ricotta, menta",
        istruzioni: `1. Griglia zucchine.\n2. Farcisci con ricotta.\n3. Arrotola.`,
        immagine: "involtini_zucchine.jpg",
        author_id: getId('laura_pasta')
    },
    {
        titolo: "Tartine al Salmone",
        categoria: "Antipasto",
        ingredienti: "Pane, salmone, formaggio, aneto",
        istruzioni: `1. Taglia pane.\n2. Spalma formaggio.\n3. Aggiungi salmone.`,
        immagine: "tartine_salmone.jpg",
        author_id: getId('martina_veggie')
    },
    {
        titolo: "Crostini Lardo e Miele",
        categoria: "Antipasto",
        ingredienti: "Pane, lardo, miele, noci",
        istruzioni: `1. Tosta pane.\n2. Metti lardo caldo.\n3. Aggiungi miele.`,
        immagine: "crostini_lardo_miele.jpg",
        author_id: getId('gino_cucina')
    },
    {
        titolo: "Caponata Siciliana",
        categoria: "Antipasto",
        ingredienti: "Melanzane, sedano, pomodoro, olive, capperi",
        istruzioni: `1. Friggi melanzane.\n2. Cuoci verdure.\n3. Unisci e fai insaporire.`,
        immagine: "caponata.jpg",
        author_id: getId('laura_pasta')
    },
    {
        titolo: "Insalata di Mare",
        categoria: "Antipasto",
        ingredienti: "Calamari, gamberi, polpo, limone",
        istruzioni: `1. Lessare il pesce.\n2. Condire con olio e limone.\n3. Servire fredda.`,
        immagine: "insalata_mare.jpg",
        author_id: getId('chefAdmin')
    },
    {
        titolo: "Polpo e Patate",
        categoria: "Secondo",
        ingredienti: "Polpo, patate, prezzemolo",
        istruzioni: `1. Lessa polpo e patate.\n2. Taglia a pezzi.\n3. Condisci.`,
        immagine: "polpo.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Salmone al Forno",
        categoria: "Secondo",
        ingredienti: "Salmone, verdure miste",
        istruzioni: `1. Metti salmone e verdure in teglia.\n2. Cuoci in forno 20 min.`,
        immagine: "salmone_verdure.jpg",
        author_id: getId('sofiacook')
    },
    {
        titolo: "Involtini di Pollo",
        categoria: "Secondo",
        ingredienti: "Pollo, prosciutto, formaggio",
        istruzioni: `1. Farcisci il pollo.\n2. Chiudi involtini.\n3. Cuoci in padella.`,
        immagine: "involtini_pollo.jpg",
        author_id: getId('gastro_nic')
    },
    {
        titolo: "Filetto di Maiale",
        categoria: "Secondo",
        ingredienti: "Filetto, vino bianco, aromi",
        istruzioni: `1. Rosola filetto.\n2. Sfuma col vino.\n3. Porta a cottura.`,
        immagine: "filetto_maiale.jpg",
        author_id: getId('dolce_giulia')
    },
    {
        titolo: "Torta al Cioccolato",
        categoria: "Dolce",
        ingredienti: "Cioccolato, burro, uova, farina",
        istruzioni: `1. Sciogli cioccolato.\n2. Unisci al composto di uova.\n3. Cuoci 35 min.`,
        immagine: "torta_cioccolato.jpg",
        author_id: getId('dolce_giulia')
    },
    {
        titolo: "Arrosto di Maiale",
        categoria: "Secondo",
        ingredienti: "Arrosto, aromi, vino",
        istruzioni: `1. Condisci arrosto.\n2. Cuoci in forno 1 ora.\n3. Affetta.`,
        immagine: "arrosto_maiale.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Spezzatino di Manzo",
        categoria: "Secondo",
        ingredienti: "Manzo, verdure, vino, brodo",
        istruzioni: `1. Rosola carne e verdure.\n2. Cuoci a lungo col brodo.`,
        immagine: "spezzatino.jpg",
        author_id: getId('davide_bbq')
    },
    {
        titolo: "Carne alla Griglia",
        categoria: "Secondo",
        ingredienti: "Misto carne, aromi",
        istruzioni: `1. Marina la carne.\n2. Griglia.\n3. Servi calda.`,
        immagine: "carne_griglia.jpg",
        author_id: getId('gastro_nic')
    },
    {
        titolo: "Spaghetti allo Scoglio",
        categoria: "Primo",
        ingredienti: "Spaghetti, cozze, vongole, gamberi",
        istruzioni: `1. Apri i frutti di mare.\n2. Cuoci pasta.\n3. Salta tutto insieme.`,
        immagine: "spaghetti_scoglio.jpg",
        author_id: getId('mario_rossi')
    },
    {
        titolo: "Torta di Panna e Fragole",
        categoria: "Dolce",
        ingredienti: "Panna, fragole, pan di spagna",
        istruzioni: `1. Fai la base.\n2. Monta la panna.\n3. Decora con fragole.`,
        immagine: "torta_fragole.jpg",
        author_id: getId('dolce_giulia')
    }
  ];

  // Inserimento Ricette
  for (const r of ricette) {
    await db.run(
      'INSERT INTO ricette (titolo, categoria, ingredienti, istruzioni, immagine, author_id) VALUES (?, ?, ?, ?, ?, ?)',
      [r.titolo, r.categoria, r.ingredienti, r.istruzioni, r.immagine, r.author_id]
    );
  }

  // Recuperiamo le ricette dal DB per avere gli ID veri
  // e collegare commenti e preferiti.
  const ricetteDb = await db.all('SELECT id, titolo FROM ricette');
  const getRicetta = (t) => {
      const rec = ricetteDb.find(r => r.titolo === t);
      if (!rec) console.error('ATTENZIONE: Ricetta "${t}" non trovata nel DB!');
      return rec ? rec.id : null;
  };

  // CREAZIONE COMMENTI
  const commenti = [
    { ricetta_id: getRicetta("Tiramisù Classico"), autore_id: getId('mario_rossi'), testo: "Perfetto! Cremoso e leggero." },
    { ricetta_id: getRicetta("Cinnamon Rolls"), autore_id: getId('sofiacook'), testo: "Profumo meraviglioso, soffici e golosi." },
    { ricetta_id: getRicetta("Pizza Margherita"), autore_id: getId('davide_bbq'), testo: "Impasto spettacolare, lievitazione perfetta." },
    { ricetta_id: getRicetta("Torta di Mele"), autore_id: getId('martina_veggie'), testo: "Classica e irresistibile, la rifaccio sempre." },
    { ricetta_id: getRicetta("Pasta Zucca e Guanciale"), autore_id: getId('chiara_dolci'), testo: "Zucca e guanciale: accoppiata vincente!" },
    { ricetta_id: getRicetta("Spaghetti alla Carbonara"), autore_id: getId('gastro_nic'), testo: "Cremosa e saporita, fatta come a Roma!" },
    { ricetta_id: getRicetta("Bucatini all’Amatriciana"), autore_id: getId('sofiacook'), testo: "Saporiti, perfetti per un pranzo in compagnia." },
    { ricetta_id: getRicetta("Baci di Dama"), autore_id: getId('andrea_homecook'), testo: "Friabili e deliziosi, perfetti col tè." },
    { ricetta_id: getRicetta("Risotto alla Barbabietola"), autore_id: getId('dolce_giulia'), testo: "Bellissimo da vedere e molto delicato." },
    { ricetta_id: getRicetta("Pollo alla Griglia con Spezie"), autore_id: getId('mario_rossi'), testo: "Cottura perfetta e profumato!" },
    { ricetta_id: getRicetta("Cheesecake ai Frutti di Bosco"), autore_id: getId('laura_pasta'), testo: "Buonissima e fresca, perfetta d'estate!" },
    { ricetta_id: getRicetta("Brownies al Cioccolato"), autore_id: getId('andrea_homecook'), testo: "Soffici dentro e croccanti fuori!" },
    { ricetta_id: getRicetta("Torta al Cioccolato"), autore_id: getId('chiara_dolci'), testo: "Cioccolatosa e soffice, fantastica!" },
    { ricetta_id: getRicetta("Arrosto di Maiale"), autore_id: getId('mario_rossi'), testo: "Cotto alla perfezione, succoso e aromatico." },
    { ricetta_id: getRicetta("Spezzatino di Manzo"), autore_id: getId('davide_bbq'), testo: "Morbidissimo, con il sugo ricco di sapore." },
    { ricetta_id: getRicetta("Carne alla Griglia"), autore_id: getId('gastro_nic'), testo: "Grigliata perfetta, esterno croccante e interno succoso." },
    { ricetta_id: getRicetta("Spaghetti allo Scoglio"), autore_id: getId('sofiacook'), testo: "Ottima, sapore di mare intenso e pasta al dente." },
    { ricetta_id: getRicetta("Insalata di Mare"), autore_id: getId('sofiacook'), testo: "Fresca e saporita, ideale per l'estate." },
    { ricetta_id: getRicetta("Polpo e Patate"), autore_id: getId('davide_bbq'), testo: "Polpo tenerissimo, un classico ben riuscito." },
    { ricetta_id: getRicetta("Salmone al Forno"), autore_id: getId('laura_pasta'), testo: "Leggero e gustoso, perfetto per una cena sana." },
    { ricetta_id: getRicetta("Involtini di Pollo"), autore_id: getId('gastro_nic'), testo: "Deliziosi e facili da preparare!" }
  ];

  for (const c of commenti) {
    if (c.ricetta_id && c.autore_id) { 
        await db.run(
        'INSERT INTO commenti (ricetta_id, autore_id, testo) VALUES (?, ?, ?)',
        [c.ricetta_id, c.autore_id, c.testo]
        );
    }
  }

  // CREAZIONE PREFERITI
  const preferiti = [
    { utente_id: getId('mario_rossi'), ricetta_id: getRicetta("Tiramisù Classico") },
    { utente_id: getId('mario_rossi'), ricetta_id: getRicetta("Cheesecake ai Frutti di Bosco") },
    { utente_id: getId('sofiacook'), ricetta_id: getRicetta("Lasagne alla Bolognese") },
    { utente_id: getId('gastro_nic'), ricetta_id: getRicetta("Brownies al Cioccolato") },
    { utente_id: getId('dolce_giulia'), ricetta_id: getRicetta("Risotto ai Funghi Porcini") },
    { utente_id: getId('mario_rossi'), ricetta_id: getRicetta("Risotto alla Barbabietola") },
    { utente_id: getId('sofiacook'), ricetta_id: getRicetta("Pasta al Pesto Genovese") },
    { utente_id: getId('sofiacook'), ricetta_id: getRicetta("Bruschetta al Pomodoro") },
    { utente_id: getId('gastro_nic'), ricetta_id: getRicetta("Torta al Limone Soffice") },
    { utente_id: getId('davide_bbq'), ricetta_id: getRicetta("Pollo alla Griglia con Spezie") },
    { utente_id: getId('chefAdmin'), ricetta_id: getRicetta("Pasta al Pesto Genovese") },
    { utente_id: getId('chiara_dolci'), ricetta_id: getRicetta("Baci di Dama") },
    { utente_id: getId('martina_veggie'), ricetta_id: getRicetta("Torta di Mele") }
  ];

  for (const p of preferiti) {
    if (p.utente_id && p.ricetta_id) {
        await db.run('INSERT INTO preferiti (utente_id, ricetta_id) VALUES (?, ?)', [p.utente_id, p.ricetta_id]);
    }
  }

  console.log(" Database popolato con successo!");
}

seed().catch(err => {
    console.error(" Errore durante il seeding:", err);
});