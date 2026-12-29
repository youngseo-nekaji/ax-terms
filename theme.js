// 화면이 그려지기 전에 저장된 밝기 설정을 적용한다.
try { const t = JSON.parse(localStorage.getItem('ax-terms') || '{}').theme; if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; } catch {}
// 오래된 브라우저가 app.js를 읽지 못하면 빈 화면 대신 안내를 보여 준다.
addEventListener('load', function () {
  var n = document.getElementById('note');
  if (n && !window.axReady) { n.textContent = '브라우저가 오래되어 앱을 열 수 없습니다. PC는 Edge나 Chrome을, Android는 Play 스토어에서 Android System WebView와 Chrome을 업데이트해 주세요.'; n.hidden = false; }
});
