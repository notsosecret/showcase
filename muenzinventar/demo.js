/* Demo: ersetzt die Claude-Anbindung durch erfundene Beispielmünzen im Speicher. Nichts wird gesichert oder verschickt. */
{
const METAL = {
  gold: ['#fff3bf', '#e2b13c', '#8a5a0c'],
  silber: ['#ffffff', '#b9bfc6', '#5d646c'],
  bi: ['#fff3bf', '#d8b24a', '#7d5c16'],
};
/* Gezeichnete Münze: Rand, Umschrift, Nennwert */
const coin = (tone, legend, big, small) => {
  const [a, b, c] = METAL[tone], ring = tone === 'bi';
  const beads = Array.from({length: 60}, (_, i) => {
    const w = i * Math.PI / 30;
    return `<circle cx="${(200 + 176 * Math.cos(w)).toFixed(1)}" cy="${(200 + 176 * Math.sin(w)).toFixed(1)}" r="3.4"/>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><defs>
<radialGradient id="g" cx=".34" cy=".28" r=".95"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>
<radialGradient id="h" cx=".66" cy=".72" r=".95"><stop offset="0" stop-color="${ring ? '#fff' : a}"/><stop offset=".55" stop-color="${ring ? '#bcc1c7' : b}"/><stop offset="1" stop-color="${ring ? '#6a7178' : c}"/></radialGradient>
<path id="t" d="M200 200m-138 0a138 138 0 1 1 276 0a138 138 0 1 1 -276 0"/></defs>
<rect width="400" height="400" fill="#1d1a20"/><circle cx="200" cy="200" r="190" fill="url(#g)"/><g fill="${c}" opacity=".55">${beads}</g>
<circle cx="200" cy="200" r="112" fill="url(#h)" stroke="${c}" stroke-opacity=".45" stroke-width="2"/>
<g fill="${c}" font-family="Georgia,serif" text-anchor="middle"><text font-size="29" letter-spacing="5"><textPath href="#t" startOffset="25%">${legend}</textPath></text>
<text x="200" y="${small ? 222 : 236}" font-size="${big.length > 3 ? 62 : 104}" font-weight="700">${big}</text>${small ? `<text x="200" y="262" font-size="27" letter-spacing="3">${small}</text>` : ''}</g></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
};
const now = Date.now(), WHY = 'Erfundener Beispielwert für die Demo, keine echte Bewertung.';
const D = [
  ['20 Franken Vreneli', 'Schweiz', '20 Franken', '1935', 'Bern', 'Gold', 6.45, 900, 'vz', 1, 640, 700, coin('gold', 'HELVETIA · 1935', '20', 'FRANKEN')],
  ['Wiener Philharmoniker 1 oz', 'Österreich', '1,50 Euro', '2015', 'Wien', 'Silber', 31.1, 999, 'st', 5, 42, 48, coin('silber', 'ÖSTERREICH · 2015', '1,50', 'EURO')],
  ['Sovereign Georg V.', 'Großbritannien', '1 Pfund', '1912', 'London', 'Gold', 7.99, 917, 'ss', 1, 800, 860, coin('gold', 'BRITANNIA · 1912', '1', 'POUND')],
  ['Morgan-Dollar', 'USA', '1 Dollar', '1881', 'San Francisco (S)', 'Silber', 26.73, 900, 'vz', 2, 45, 80, coin('silber', 'E PLURIBUS · 1881', '1', 'DOLLAR')],
  ['Maria-Theresien-Taler, Nachprägung', 'Österreich', '1 Taler', '1780', 'Wien', 'Silber', 28.07, 833, 'vz', 3, 29, 36, coin('silber', 'M · THERESIA · 1780', '1', 'TALER')],
  ['2 Euro Gedenkmünze', 'Finnland', '2 Euro', '2004', 'Vantaa', 'Kupfer-Nickel, Nickel-Messing', 8.5, null, 'vz', 1, 15, 30, coin('bi', 'SUOMI · 2004', '2', 'EURO')],
  ['Britannia 1 oz', 'Großbritannien', '2 Pfund', '2021', 'Llantrisant', 'Silber', 31.1, 999, 'st', 4, 41, 47, coin('silber', 'BRITANNIA · 2021', '2', 'POUNDS')],
  ['5 Mark Kaiserreich', 'Deutschland', '5 Mark', '1907', 'Berlin (A)', 'Silber', 27.78, 900, 'ss', 1, 38, 60, coin('silber', 'DEUTSCHES REICH · 1907', '5', 'MARK')],
].map(([title, country, denomination, year, mint, metal, weight, fineness, grade, quantity, low, high, pic], i) => ['coins/demo' + i, {
  title, country, denomination, year, mint, metal, weight, fineness, grade, quantity, low, high, why: WHY, sources: [], photos: [pic], thumb: pic, views: {[pic]: pic}, flip: '', from: ['demo' + i],
  melt: fineness ? Math.round(weight * fineness / 1000 * (metal === 'Gold' ? 108 : 1.24) * 100) / 100 : null, web: false, deep: 1, valuedAt: now, createdAt: now - i * 1000,
}]);
const store = new Map(D), subs = [];
const snap = c => {const docs = [...store].filter(([k]) => k.startsWith(c + '/')).map(([k, v]) => ({id: k.split('/')[1], data: () => ({...v})})); return {docs, empty: !docs.length, metadata: {fromCache: false}}};
const fire = () => subs.forEach(([c, f]) => f(snap(c)));
const db = {
  collection: c => ({onSnapshot(f) {subs.push([c, f]); setTimeout(() => f(snap(c)))}}),
  doc: k => ({
    set: async d => {store.set(k, {...d}); fire()},
    update: async d => {store.set(k, {...store.get(k), ...d}); fire()},
    delete: async () => {store.delete(k); fire()},
    acquire: async () => ({acquired: false}),
  }),
};
const assets = {upload: async () => {throw {code: 'unavailable'}}, delete: async () => {}};
const downloads = {save: async ({filename, data}) => {const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], {type: 'text/csv'})); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)}};
window.claude = {use: async n => ({db, assets, downloads})[n] ?? null};
}
