import { Publication } from '@/types/publication';

const MONTHS = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];

// IEEE-style details after the venue: "vol. 25, no. 11, pp. 20443–20460, Nov. 2026".
export function citationDetails(pub: Publication) {
    const parts: string[] = [];
    if (pub.volume) parts.push(`vol. ${pub.volume}`);
    if (pub.issue) parts.push(`no. ${pub.issue}`);
    if (pub.pages) parts.push(`pp. ${pub.pages.replace(/-+/g, '–')}`);
    const month = pub.month && /^\d+$/.test(pub.month) ? MONTHS[Number(pub.month) - 1] : pub.month;
    parts.push(month ? `${month} ${pub.year}` : String(pub.year));
    return parts.join(', ');
}
