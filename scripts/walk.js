window.__r = 'running';
window.animate = mv => { turn(cs, mv); paint(); return Promise.resolve(true); };
(async () => {
  try { localStorage.clear(); } catch (e) {}
  open(0);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let clicks = 0; const seen = [];
  while (clicks < 400 && L < LESSONS.length - 1 && !document.getElementById('ctrl').hidden) {
    while (busy || playing) await wait(20);
    seen.push(L + '.' + D + ':' + document.getElementById('bPlay').textContent.slice(0, 3));
    document.getElementById('bPlay').click(); clicks++;
    await wait(20);
  }
  window.__r = JSON.stringify({ clicks, lesson: L + 1, lessonsSeen: new Set(seen.map(s => s.split('.')[0])).size, sample: seen.slice(28, 44).join(' ') });
})();
1
