import { cx } from '../../lib/cx.js';
import './lamplight.css';

/**
 * A lamp's light: one warm pool that comes up when it is lit, then breathes, very slowly,
 * like a flame in still air. It lies behind what its parent holds (the words of LampVoice,
 * the ॐ of the mantra's designs): the parent is positioned, holds the stacking context, and
 * tunes the light with --lamp-* on itself (lamplight.css).
 *
 * lit:   whether it has come up.
 * blend: how it meets the ground beneath it.
 *   'lay' (default): ochre laid over it, a warm tint.
 *   'add':  added to it (screen), so on a coloured ground (clay) it brightens toward amber
 *           rather than tinting.
 *   'gild' (Archive: for the archived mantra row, swatches and mandala-gold, src/archive/program/mantra/): on a pale ground (the gold bands), it deepens the ground's own gold (overlay)
 *           instead of laying ochre on it, which mixes toward brown and reads as shadow.
 *   Blended, the parent must not isolate, so the light reaches that ground.
 * Decorative.
 */
export function Lamplight({ lit, blend = 'lay', className }) {
  return <span className={cx('lamplight', blend !== 'lay' && `lamplight--${blend}`, lit && 'is-lit', className)} aria-hidden="true" />;
}
