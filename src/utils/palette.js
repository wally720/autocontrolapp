export const palettes = { amber: 'Ámbar', ice: 'Hielo', coral: 'Coral', jade: 'Jade', violet: 'Violeta' };
export const resolvePalette = value => Object.hasOwn(palettes, value) ? value : 'amber';
