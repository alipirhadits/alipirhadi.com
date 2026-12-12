document.documentElement.classList.add('js');
try { const theme=localStorage.getItem('ap-theme'); document.documentElement.dataset.theme=(theme==='dark'||theme==='light')?theme:'light'; } catch {}
