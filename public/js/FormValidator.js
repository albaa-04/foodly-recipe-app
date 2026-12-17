 // CLASSE FormValidator
 // Gestisce la validazione lato client dei form.
 // L'obiettivo è fornire un feedback immediato all'utente e prevenire
 // l'invio di dati palesemente errati al server.
 
export default class FormValidator {

    constructor(formId) {
        this.form = document.getElementById(formId);
        
        // Se il form non esiste nella pagina corrente, usciamo subito.
        if (!this.form) return;

        // Intercettiamo l'invio del form per eseguire i controlli prima che parta la richiesta HTTP.
        this.form.addEventListener('submit', (e) => this.validate(e));
        
        // Aggiungiamo un ascoltatore 'input' su tutti i campi.
        // Quando l'utente inizia a correggere, nascondiamo subito l'errore rosso.
        this.form.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', () => {
                input.classList.remove('is-invalid'); // Rimuove bordo rosso Bootstrap
                
                // Cerchiamo il div dell'errore 
                const errorDiv = document.getElementById(input.id + 'Error'); 
                if(errorDiv) errorDiv.style.display = 'none';
            });
        });
    }

    validate(event) {
        let isValid = true;
        
        const password = document.getElementById('password');
        const confirm = document.getElementById('confirmPassword');
        const passError = document.getElementById('passwordError');
        const confirmError = document.getElementById('confirmError');

        // Se non siamo nel form di registrazione usciamo.
        if (!password || !confirm) return;

        // Reset preventivo dello stato 
        password.classList.remove('is-invalid');
        confirm.classList.remove('is-invalid');
        passError.style.display = 'none';
        confirmError.style.display = 'none';

        // COMPLESSITÀ PASSWORD
        // Richiede: Min 8 caratteri, 1 Maiuscola, 1 minuscola, 1 numero, 1 simbolo.
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

        // CONTROLLO ROBUSTEZZA
        if (!regex.test(password.value)) {
            isValid = false;
            password.classList.add('is-invalid'); 
            passError.textContent = 'La password deve avere 8 caratteri, maiuscola, minuscola, numero e simbolo.';
            passError.style.display = 'block'; 
        } 

        // CONTROLLO CORRISPONDENZA
        // Questo controllo è indipendente dal primo. 
        // Anche se la password è debole, se non coincidono dobbiamo segnalarlo.
        if (password.value !== confirm.value) {
            isValid = false;
            confirm.classList.add('is-invalid'); 
            confirmError.textContent = 'Le password non coincidono.';
            confirmError.style.display = 'block'; 
        }

        // BLOCCO INVIO 
        // Se anche solo un controllo è fallito, blocchiamo il comportamento standard del browser.
        if (!isValid) {
            event.preventDefault();     // Impedisce il reload della pagina / invio dati
            event.stopPropagation();    // Ferma la propagazione dell'evento
        }
    }
}