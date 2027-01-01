import evening from './evening.webp?url';

/**
 * The evening before the Guru's night: the paper of the day goes through apricot, rose and a grey violet into slate, as a sky does, its colours lying a little uneven.
 * It is light longest at the right, where he sits. Decorative.
 */
export function DawnEvening() {
  return (
    <div className="dawn-evening" aria-hidden="true">
      <img src={evening} alt="" width={1600} height={620} loading="lazy" decoding="async" />
    </div>
  );
}
