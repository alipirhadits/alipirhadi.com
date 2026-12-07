try { const theme=localStorage.getItem('ap-theme'); document.documentElement.dataset.theme=(theme==='dark'||theme==='light')?theme:'light'; } catch {}
