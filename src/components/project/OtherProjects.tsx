import Image from 'next/image';
import Link from 'next/link';

/** The other projects, so a visitor can move on without going back to the list. */
export default function OtherProjects({ projects }: { projects: any[] }) {
  if (projects.length === 0) return null;
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
      {projects.map((p) => (
          <li key={p.slug}>
            <Link href={`/projects/${p.slug}`} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-haze">
                <Image src={p.image} alt={`${p.name}, ${p.location}`} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </div>
              <h3 className="mt-4 group-hover:text-rust">{p.name}</h3>
              <p className="mt-1 text-[17px]">
                {p.type}, {p.location}
              </p>
            </Link>
          </li>
      ))}
    </ul>
  );
}
