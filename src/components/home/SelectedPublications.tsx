import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Publication } from '@/types/publication';
import { venueMap, venueShort } from '@/lib/venueMap';
import { citationDetails } from '@/lib/citation';

interface SelectedPublicationsProps {
    publications: Publication[];
    title?: string;
    figures?: boolean;
}

// Title, authors and venue on a line each, with the paper figure on the left unless `figures` is false.
export default function SelectedPublications({ publications, title = 'Selected Publications', figures = true }: SelectedPublicationsProps) {
    return (
        <section className="card fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="mb-4 flex items-baseline justify-between border-b border-neutral-200 pb-2">
                <h2 className="text-xl font-semibold tracking-tight text-primary">{title}</h2>
                <Link
                    href="/publications"
                    prefetch={true}
                    className="text-sm font-medium text-accent underline-offset-2 hover:underline"
                >
                    View all →
                </Link>
            </div>

            <ol className="space-y-5">
                {publications.map((pub, index) => {
                    const rawVenue = pub.journal || pub.conference || '';
                    const displayVenue = venueMap[rawVenue] || rawVenue;
                    const shortVenue = venueShort[rawVenue];

                    return (
                        <li
                            key={pub.id}
                            style={{ animationDuration: '0.4s', animationDelay: `${0.1 * index}s` }}
                            className={cn('fade-in-up', figures && pub.preview && 'sm:grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4')}
                        >
                            {figures && pub.preview && (
                                <div className="relative mb-3 aspect-[16/9] overflow-hidden rounded-md border border-neutral-200 bg-white sm:mb-0">
                                    <Image
                                        src={`/papers/${pub.preview}`}
                                        alt=""
                                        fill
                                        sizes="(max-width: 640px) 100vw, 176px"
                                        className="object-contain"
                                    />
                                </div>
                            )}

                            <div>
                                <h3 className="text-[0.95rem] font-medium leading-relaxed text-primary">
                                    {pub.title}
                                </h3>

                                <p className="text-[0.95rem] leading-relaxed text-neutral-600">
                                    {pub.authors.map((author, idx) => (
                                        <span key={idx}>
                                            <span className={author.isHighlighted ? 'font-semibold text-self' : ''}>
                                                {author.name}
                                            </span>
                                            {(author.isCoAuthor || author.isCorresponding) && (
                                                <sup className={author.isHighlighted ? 'text-self' : 'text-neutral-600'}>
                                                    {author.isCoAuthor && '†'}
                                                    {author.isCorresponding && '*'}
                                                </sup>
                                            )}
                                            {idx < pub.authors.length - 1 && ', '}
                                        </span>
                                    ))}
                                </p>

                                <p className="text-pretty text-[0.95rem] leading-relaxed text-neutral-600">
                                    {displayVenue && (
                                        <>
                                            <span className="italic">{displayVenue}</span>
                                            {shortVenue && <> (<span className="font-semibold">{shortVenue}</span>)</>}
                                            {', '}
                                        </>
                                    )}
                                    {citationDetails(pub)}.
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
