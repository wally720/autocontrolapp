import { useState } from 'react';
import { palettes, resolvePalette } from '../utils/palette';

const key = 'autogasto.palette';
try {
  document.documentElement.dataset.palette = resolvePalette(localStorage.getItem(key));
} catch {
  document.documentElement.dataset.palette = 'amber';
}

export default function PaletteSelector() {
  const [palette, setPalette] = useState(document.documentElement.dataset.palette);
  function change(event) {
    const next = resolvePalette(event.target.value);
    document.documentElement.dataset.palette = next;
    setPalette(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // La paleta sigue disponible durante la sesión sin almacenamiento local.
    }
  }
  return (
    <label className="palette">
      <select aria-label="Paleta de colores" value={palette} onChange={change}>
        {Object.entries(palettes).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
  );
}
