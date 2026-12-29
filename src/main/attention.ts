/** What waits for the person: unread messages and missed calls not seen yet. */
export interface Attention {
  messages: number;
  calls: number;
}

export const noAttention: Attention = { messages: 0, calls: 0 };

/** Counts from the window, whatever it sends: whole numbers from 0, at most a large one. */
export function attentionFrom(messages: unknown, calls: unknown): Attention {
  const count = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value)
      ? Math.min(Math.max(Math.floor(value), 0), 1_000_000)
      : 0;
  return { messages: count(messages), calls: count(calls) };
}

export const needsAttention = ({ messages, calls }: Attention) => messages + calls > 0;

/** For the tooltip of the tray and the description of the dot; empty when nothing waits. */
export function attentionText({ messages, calls }: Attention) {
  const parts = [];
  if (messages > 0) parts.push(`${messages} unread ${messages === 1 ? 'message' : 'messages'}`);
  if (calls > 0) parts.push(`${calls} missed ${calls === 1 ? 'call' : 'calls'}`);
  return parts.join(', ');
}

const red = [0x4d, 0x48, 0xe5]; // #e5484d as blue, green, red.

/**
 * Paints a red dot into a square picture of 32-bit pixels (blue, green, red, alpha, with the colour
 * multiplied by the alpha, as Electron gives and takes them), in its upper right corner, with a
 * clear ring around it so that it stands apart from the picture below. The edges are smoothed.
 * `dot` is the diameter as a part of the side.
 */
export function paintDot(pixels: Buffer, side: number, dot = 0.5): Buffer {
  const out = Buffer.from(pixels);
  const radius = (side * dot) / 2;
  const ring = Math.max(1, side / 16);
  // The centre in the corner, a radius from the top and the right; pixels are measured at their middle.
  const [cx, cy] = [side - radius, radius];
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const cut = Math.min(Math.max(radius + ring + 0.5 - distance, 0), 1);
      if (cut === 0) continue;
      const fill = Math.min(Math.max(radius + 0.5 - distance, 0), 1);
      const at = (y * side + x) * 4;
      for (let channel = 0; channel < 4; channel++) {
        const below = (out[at + channel] ?? 0) * (1 - cut);
        const colour = channel === 3 ? 255 : (red[channel] ?? 0);
        out[at + channel] = Math.round(below + colour * fill);
      }
    }
  }
  return out;
}

/** A red dot alone, on a clear square. */
export const dotPixels = (side: number) => paintDot(Buffer.alloc(side * side * 4), side, 0.75);
