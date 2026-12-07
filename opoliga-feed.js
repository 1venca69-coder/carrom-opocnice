// Modrá síla: klubový web je jediným zdrojem zapsaných výsledků a pořadí.
(() => {
  const FEED = 'https://carrom-opocnice-klub.dustypanda4.chatgpt.site/api/opoliga';
  const VALID_DATE = /^2026-\d{2}-\d{2}$/;
  let active = false;
  let lastAttempt = 0;

  function snapshot(data) {
    if (![data?.players, data?.matches, data?.standings].every(Array.isArray) ||
        !data.players.length || !data.matches.length || !data.standings.length) throw Error('Neúplný přehled');
    const names = new Map(data.players.map(p => [p.id, p.name]));
    const ids = new Set();
    const matches = data.matches.map(m => {
      if (typeof m.id !== 'string' || !m.id || ids.has(m.id) || !VALID_DATE.test(m.date) ||
          !names.has(m.player1) || !names.has(m.player2) || m.player1 === m.player2 ||
          ![m.score1, m.score2].every(n => Number.isInteger(n) && n >= 0)) throw Error('Neplatný zápas');
      ids.add(m.id);
      return {...m, first: names.get(m.player1), second: names.get(m.player2)};
    });
    const standings = data.standings.map(p => {
      if (!names.has(p.playerId) || ![p.rank, p.played, p.wins, p.draws, p.losses, p.points, p.for, p.against, p.diff].every(Number.isInteger))
        throw Error('Neplatné pořadí');
      return [p.rank, names.get(p.playerId), p.played, p.wins, p.draws, p.losses,
        p.points, p.for + ' : ' + p.against, (p.diff > 0 ? '+' : '') + p.diff];
    });
    return { matches, standings };
  }

  function cell(row, text) {
    const td = document.createElement('td');
    td.textContent = text;
    row.append(td);
    return td;
  }

  async function sync() {
    const status = document.getElementById('opoliga-sync-status');
    const results = document.getElementById('liga-results');
    const league = document.querySelector('table[aria-label="Pořadí Bernard Opoligy 2026"] tbody');
    if (!status || !results || !league || active) return;
    active = true;
    lastAttempt = Date.now();
    try {
      const response = await fetch(FEED, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw Error('HTTP ' + response.status);
      const { matches, standings } = snapshot(await response.json());
      const rows = matches.map(m => {
        const row = document.createElement('tr');
        row.dataset.matchId = m.id;
        row.title = 'Místo: ' + m.place;
        const time = document.createElement('time');
        time.dateTime = m.date;
        time.textContent = m.date.split('-').reverse().map(Number).join('. ');
        cell(row, '').append(time);
        cell(row, m.first);
        cell(row, m.second);
        cell(row, m.score1 + ' : ' + m.score2);
        return row;
      });
      const ranks = standings.map(values => {
        const row = document.createElement('tr');
        values.forEach(value => cell(row, value));
        return row;
      });
      results.replaceChildren(...rows);
      league.replaceChildren(...ranks);
      if (typeof latestLeague === 'function') latestLeague();
      status.textContent = 'Výsledky z klubového webu: ' + matches.length + ' zápasů.';
    } catch (error) {
      status.textContent = 'Klubový web se nepodařilo načíst. Zobrazené výsledky mohou být starší.';
    } finally {
      active = false;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    sync();
    const refreshVisible = () => {
      if (!document.hidden && Date.now() - lastAttempt >= 60000) sync();
    };
    document.addEventListener('visibilitychange', refreshVisible);
    setInterval(refreshVisible, 60000);
  });
})();
