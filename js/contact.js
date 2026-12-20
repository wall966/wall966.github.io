/* =========================================================
   contact.js : fenêtre de contact + envoi à Formspree
   - Les boutons data-open-contact ouvrent la fenêtre au premier plan
   - Échap, la croix ou un clic sur le fond la ferment
   - Sans JavaScript, les liens mènent à la section Contact
     et le formulaire s'envoie normalement (page Formspree)
   ========================================================= */

(() => {
  const dialog = document.getElementById('contact-dialog');
  const form = document.getElementById('contact-form');
  if (!dialog || !form) return;

  const status = document.getElementById('contact-status');
  const button = form.querySelector('button[type="submit"]');
  const t = (key, fallback) => (window.I18n && I18n.t(key)) || fallback;

  // ---------- Ouvrir / fermer ----------
  function openDialog(event) {
    if (typeof dialog.showModal !== 'function') return; // très vieux navigateur : on garde le lien
    event.preventDefault();
    status.textContent = '';
    dialog.showModal();
    document.documentElement.classList.add('is-dialog-open'); // bloque le défilement de la page
    form.querySelector('input:not([type="hidden"]):not(.contact__trap)').focus();
  }

  document.querySelectorAll('[data-open-contact]').forEach((el) => el.addEventListener('click', openDialog));
  dialog.querySelector('[data-close-contact]').addEventListener('click', () => dialog.close());

  // Clic sur le fond sombre (en dehors de la fenêtre) : on ferme
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => document.documentElement.classList.remove('is-dialog-open'));

  // ---------- Envoi ----------
  function showStatus(key, fallback, type) {
    status.textContent = t(key, fallback);
    status.className = `contact__status contact__status--${type}`;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    showStatus('contact.form.sending', 'Envoi en cours…', 'info');

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`Formspree : ${response.status}`);

      form.reset();
      showStatus('contact.form.success', 'Merci ! Votre message a bien été envoyé, je vous réponds rapidement.', 'success');
    } catch (error) {
      console.error('Envoi du formulaire impossible :', error);
      showStatus('contact.form.error', "Le message n'a pas pu être envoyé. Réessayez, ou écrivez-moi sur LinkedIn.", 'error');
    } finally {
      button.disabled = false;
    }
  });
})();
