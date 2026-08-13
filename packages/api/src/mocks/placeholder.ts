const PALETTES: Array<[string, string]> = [
  ["#1e3a5f", "#2d6a8f"],
  ["#3d2c4a", "#6b4a7a"],
  ["#1f4037", "#3f7d63"],
  ["#4a2c1a", "#8a5a3a"],
  ["#2b2d42", "#5c6280"],
  ["#42302b", "#7d5a4a"],
  ["#1b3a4b", "#4a7a8c"],
  ["#3a2f4a", "#6a5a8a"],
];

function hash(input: string): number {
  let value = 0;
  for (let i = 0; i < input.length; i += 1) {
    value = (value << 5) - value + input.charCodeAt(i);
    value |= 0;
  }
  return Math.abs(value);
}

function initials(label: string): string {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function placeholderImage(seed: string, label = "", width = 800, height = 500): string {
  const index = hash(seed) % PALETTES.length;
  const [from, to] = PALETTES[index]!;
  const text = label ? initials(label) : "";
  const fontSize = Math.round(Math.min(width, height) / 3.5);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/></linearGradient></defs>
<rect width="${width}" height="${height}" fill="url(#g)"/>
<text x="50%" y="50%" dy=".35em" text-anchor="middle" fill="rgba(255,255,255,.35)" font-family="Georgia,serif" font-size="${fontSize}" font-weight="700">${text}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\n/g, ""))}`;
}

export function placeholderAvatar(name: string): string {
  return placeholderImage(`avatar-${name}`, name, 240, 240);
}
