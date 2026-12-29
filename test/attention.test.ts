import { describe, expect, it } from 'vitest';
import { attentionFrom, attentionText, dotPixels, paintDot } from '../src/main/attention.js';

describe('what waits', () => {
  it('takes whole counts from 0 from the window, whatever it sends', () => {
    expect(attentionFrom(3, 1)).toEqual({ messages: 3, calls: 1 });
    expect(attentionFrom(-2, 2.7)).toEqual({ messages: 0, calls: 2 });
    expect(attentionFrom('5', Number.NaN)).toEqual({ messages: 0, calls: 0 });
    expect(attentionFrom(Infinity, 1e12)).toEqual({ messages: 0, calls: 1_000_000 });
  });

  it.each([
    [0, 0, ''],
    [1, 0, '1 unread message'],
    [4, 0, '4 unread messages'],
    [0, 1, '1 missed call'],
    [2, 3, '2 unread messages, 3 missed calls'],
  ])('%i messages and %i calls read "%s"', (messages, calls, text) => {
    expect(attentionText({ messages, calls })).toBe(text);
  });
});

describe('the red dot', () => {
  const side = 32;
  const pixel = (pixels: Buffer, x: number, y: number) => [
    ...pixels.subarray((y * side + x) * 4, (y * side + x) * 4 + 4),
  ];
  const grey = Buffer.alloc(side * side * 4, 0x80);

  it('is red and opaque in the upper right corner, and leaves the rest of the picture', () => {
    const painted = paintDot(grey, side);
    expect(pixel(painted, 24, 8)).toEqual([0x4d, 0x48, 0xe5, 255]);
    expect(pixel(painted, 4, 28)).toEqual([0x80, 0x80, 0x80, 0x80]);
    expect(pixel(grey, 24, 8)).toEqual([0x80, 0x80, 0x80, 0x80]); // A copy is painted.
  });

  it('has a clear ring around it', () => {
    const painted = paintDot(grey, side);
    // Left of the dot, which reaches from x 16 to 32 on its middle line: the ring (its outer edge smoothed), then the
    // picture.
    expect(pixel(painted, 15, 8)[3]).toBe(0);
    expect(pixel(painted, 11, 8)).toEqual([0x80, 0x80, 0x80, 0x80]);
  });

  it('alone, is on a clear square', () => {
    const alone = dotPixels(side);
    expect(pixel(alone, 20, 12)[3]).toBe(255);
    expect(pixel(alone, 0, 31)).toEqual([0, 0, 0, 0]);
  });
});
