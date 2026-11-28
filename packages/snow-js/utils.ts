// "#rrggbb" → per-channel 0–255. The single hex-parsing primitive: color
// specs, the galaxy kernel gains, and hosts' CSS strings all derive from it.
export function hexChannels(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

// "#rrggbb" → normalised RGBA, opaque.
export function channelsOf(hex: string): [number, number, number, number] {
  const [r, g, b] = hexChannels(hex);
  return [r / 255, g / 255, b / 255, 1];
}
