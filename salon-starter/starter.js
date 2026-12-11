(() => {
  const toast = document.querySelector('.demo-toast');
  if (!toast) return;
  let timer;
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-demo-action]');
    if (!button) return;
    const label = button.dataset.demoAction;
    const isSocial = button.classList.contains('demo-social');
    toast.textContent = isSocial ? 'Здесь будет ваш контакт: '+label+'.' : /маршрут/i.test(label) ? 'Здесь будет маршрут до вашего салона.' : 'Здесь будет онлайн-запись вашего салона.';
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(()=> { toast.hidden = true; }, 3200);
  });
})();
