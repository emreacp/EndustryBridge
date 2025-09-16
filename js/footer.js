
document.addEventListener('DOMContentLoaded', () => {
  fetch('/components/footer.html')
    .then(res => res.text())
    .then(html => {
      const el = document.getElementById('footer-container');
      if (el) el.innerHTML = html;
    })
    .catch(() => {
      // sessiz geç, footer opsiyonel
    });
});
