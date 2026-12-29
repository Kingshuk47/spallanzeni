/* Sends a demo request to the Spallanzeni bookings sheet. */
(() => {
  const form = document.querySelector('#bookForm'), msg = document.querySelector('#bookMsg'), btn = form.querySelector('button');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (document.querySelector('#hp').value) return;
    btn.disabled = true; btn.textContent = 'Sending'; msg.textContent = ''; msg.className = '';
    try {
      // The reply cannot be read from another site, so only network failures show up here.
      await fetch(form.action, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(new FormData(form)) });
      form.reset();
      msg.textContent = 'Thank you. Your request has been sent and we will contact you to confirm a time. If you do not hear from us, write to contact@spallanzeni.com.';
    } catch {
      msg.className = 'no';
      msg.textContent = 'Your request was not sent. Check your connection and try again, or write to contact@spallanzeni.com.';
    }
    btn.disabled = false; btn.textContent = 'Book my demo';
  });
})();
