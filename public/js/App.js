// CLASSE APP (Gestione Frontend)
// Questa classe centralizza la logica JavaScript lato client.
// Gestisce l'interattività dell'interfaccia utente.
 
export default class App {
    
    constructor() {
        // Avviamo i listener al caricamento della pagina
        this.initTabs();            
        this.initAutoLoginModal(); 
        this.initPasswordToggle();  
    }

     // GESTIONE TABS
     // Permette di aprire una pagina direttamente su una specifica tab
     // leggendo l'hash nell'URL.

    initTabs() {
        const hash = window.location.hash;
        
        if (hash) {
            // Cerchiamo l'elemento (link o bottone) che controlla quella tab
            // Supporta sia la sintassi standard di Bootstrap che i link 
            const tabTriggerEl = document.querySelector(`a[href="${hash}"], button[data-bs-target="${hash}"]`);
            
            // controlliamo se l'elemento esiste e se Bootstrap è caricato
            if (tabTriggerEl && typeof bootstrap !== 'undefined') {
                const tab = new bootstrap.Tab(tabTriggerEl); 
                tab.show(); // Attiva la tab visivamente
            }
        }
    }

      // GESTIONE MODALE LOGIN AUTOMATICO
      // Controlla se nell'URL è presente il parametro ?showLogin=true.
      // Questo meccanismo permette al Backend di "comandare" al Frontend
      // di aprire il popup di login 

initAutoLoginModal() {
    const urlParams = new URLSearchParams(window.location.search);
    const shouldOpenLogin = urlParams.get('showLogin') === 'true';
    
    if (shouldOpenLogin) {
        const modalEl = document.getElementById('loginModal');
        
        if (modalEl && typeof bootstrap !== 'undefined') {
            // Rimuoviamo forzatamente eventuali residui di vecchi backdrop
            document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
            document.body.classList.remove('modal-open');
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';

            // Inizializziamo il modal
            const loginModal = new bootstrap.Modal(modalEl);
            
            // Usiamo un piccolissimo ritardo (timeout) per dare tempo al browser 
            // di resettarsi prima di mostrare il modal
            setTimeout(() => {
                loginModal.show();
            }, 100);
        }
    }
}
 
      // MOSTRA/NASCONDI PASSWORD
      // Gestisce il click sull'icona "occhio" nei form di login e registrazione.
     
    initPasswordToggle() {
        const buttons = document.querySelectorAll('.password-toggle');

        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault(); 

                const input = btn.closest('.input-group').querySelector('input');
                const icon = btn.querySelector('i');

                // Logica di toggle
                if (input.type === 'password') {
                    // Mostra password in chiaro
                    input.type = 'text';    
                    icon.classList.replace('bi-eye', 'bi-eye-slash'); // Cambia icona
                } else {
                    // Nascondi password
                    input.type = 'password';
                    icon.classList.replace('bi-eye-slash', 'bi-eye'); // Ripristina icona
                }
            });
        });
    }
}