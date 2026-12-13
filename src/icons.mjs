// Icones de Yandess : de simples emojis (aucune image, zero poids). Choisis anciens et courants,
// pour qu'ils s'affichent aussi sur les vieux telephones Android.
export const EMOJI = {
  pret: '💰', pourcentage: '🏷️', age: '🎂', imc: '⚖️', qr: '📲', motdepasse: '🔒',
  mots: '📝', convertisseur: '💱', interets: '📈', calories: '🍎', photo: '🖼️', date: '📅',
  install: '📲',
};
export const icon = (id) => `<span class='ic' aria-hidden='true'>${EMOJI[id]}</span>`;
// Favicon : un petit SVG integre directement dans chaque page (pas de requete en plus).
export const FAVICON = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='#0b0b0c'/><path d='M17 16l15 20 15-20M32 36v14' fill='none' stroke='#fff' stroke-width='9' stroke-linecap='round' stroke-linejoin='round'/><circle cx='50' cy='50' r='6' fill='#e2231a'/></svg>`;
