import { MoreFoot } from './MoreFoot.jsx';

/** The list, and at its foot a button that adds the next talks. What it is given: README.md */
export function MoreButton({ draw, ...way }) {
  return (
    <>
      {draw(way.talks)}
      <MoreFoot {...way} />
    </>
  );
}
