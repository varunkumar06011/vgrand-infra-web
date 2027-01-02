import WalkthroughBlock from './WalkthroughBlock';

/** pictures taken inside the walkthrough itself (East facing, first interior style) */
const VIEWS = [
  { id: 'living', name: 'Living room', src: '/images/flat/living.webp' },
  { id: 'dining', name: 'Dining', src: '/images/flat/dining.webp' },
  { id: 'kitchen', name: 'Kitchen', src: '/images/flat/kitchen.webp' },
  { id: 'master', name: 'Master bedroom', src: '/images/flat/master.webp' },
  { id: 'whole', name: 'Whole flat', src: '/images/flat/whole.webp' },
];

/** Elite Homes: the 3 BHK, East and West facing. */
export default function FlatWalkthrough() {
  return (
    <WalkthroughBlock
      title="Step inside the 3 BHK"
      plan="east"
      views={VIEWS}
      ariaLabel="Open the 3D walkthrough of the 3 BHK flat"
      features={['Guided room-by-room tour', 'Three interior styles', 'Morning to night', 'East and West facing']}
    >
      <p>
        Walk through the furnished flat in 3D, on your phone or laptop. It is built to scale from the floor plan, for both the East and West facing
        homes. Take the guided tour, or explore every room yourself.
      </p>
    </WalkthroughBlock>
  );
}
