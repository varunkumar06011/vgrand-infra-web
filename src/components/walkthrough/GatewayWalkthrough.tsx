import WalkthroughBlock from './WalkthroughBlock';

/** V Grand Gateway: the shared walkthrough on its two 2 BHK plans. */
export default function GatewayWalkthrough() {
  return (
    <WalkthroughBlock
      title="Step inside the 2 BHK"
      plan="g970"
      ariaLabel="Open the 3D walkthrough of the 2 BHK flats"
      experience={{ projectName: 'V Grand Gateway', plans: ['g900', 'g970'], telugu: true, roomBar: true }}
      features={['Furnished rooms', 'Tap a room to go there', 'English and Telugu', 'Furnished or empty', 'Morning to night', '900 and 970 sq.ft']}
    >
      <p>
        Walk through the furnished 900 sq.ft and 970 sq.ft flats in 3D, on your phone or laptop. Both are built to scale from the architect&apos;s
        floor plan. Let us show you every room, or tap a room and look around yourself. Available in English and <span lang="te">తెలుగు</span>.
      </p>
    </WalkthroughBlock>
  );
}
