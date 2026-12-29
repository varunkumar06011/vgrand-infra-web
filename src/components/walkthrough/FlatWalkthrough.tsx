import WalkthroughBlock from './WalkthroughBlock';

/** Elite Homes: the 3 BHK, East and West facing. */
export default function FlatWalkthrough() {
  return (
    <WalkthroughBlock
      title="Step inside the 3 BHK"
      plan="east"
      ariaLabel="Open the 3D walkthrough of the 3 BHK flat"
      features={['Guided room-by-room tour', 'Dollhouse view', 'Three interior styles', 'Morning to night', 'East and West facing', 'Furnished or bare shell']}
    >
      <p>
        Walk through the furnished flat in 3D, on your phone or laptop. It is built to scale from the floor plan, for both the East and West facing
        homes. Take the guided tour, or explore every room yourself.
      </p>
    </WalkthroughBlock>
  );
}
