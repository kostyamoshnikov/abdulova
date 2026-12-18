(() => {
  const alternate = document.querySelector('.ka-languages a');
  if (!alternate) return;
  const target = new URL(alternate.href);
  function sync() {
    target.search = location.search;
    target.hash = location.hash;
    alternate.href = target.href;
  }
  sync();
  window.addEventListener('pageshow',sync);
  window.addEventListener('hashchange',sync);
  window.addEventListener('popstate',sync);
})();
