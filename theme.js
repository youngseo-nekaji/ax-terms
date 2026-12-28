// 화면이 그려지기 전에 저장된 밝기 설정을 적용한다.
try { const t = JSON.parse(localStorage.getItem('ax-terms') || '{}').theme; if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; } catch {}
