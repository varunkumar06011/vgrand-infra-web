import Image from 'next/image';

/** The V Grand Infra mark. The file is white on black; `screen` drops the black on dark surfaces. */
export default function Logo({ size = 72, className = '' }: { size?: number; className?: string }) {
  return (
    <Image
      src="/icon.io/android-chrome-192x192.png"
      alt="V Grand Infra"
      width={size}
      height={size}
      priority
      className={`mix-blend-screen ${className}`}
    />
  );
}
