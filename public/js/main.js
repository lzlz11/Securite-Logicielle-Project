// CampusMart front-end helpers
document.addEventListener('DOMContentLoaded', () => {
  // Confirm before emptying a cart line
  document.querySelectorAll('form[data-confirm]').forEach((f) =>
    f.addEventListener('submit', (e) => { if (!confirm(f.dataset.confirm)) e.preventDefault(); }));
});

// const routes = {
//   home: '/',
//   products: '/products',
//   scoreboard: '/score-board', // TODO: remove before going live!
// };
