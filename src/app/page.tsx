import { getConfig } from '@/lib/config';
import { getMarkdownContent, getBibtexContent, getTomlContent, getPageConfig } from '@/lib/content';
import { parseBibTeX } from '@/lib/bibtexParser';
import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import Services, { ServiceGroup } from '@/components/home/Services';
import Awards, { AwardItem } from '@/components/home/Awards';

interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list' | 'services' | 'awards';
  title?: string;
  source?: string;
  filter?: string;
  limit?: number;
  figures?: boolean;
}

interface AboutConfig {
  profile?: { research_interests?: string[] };
  sections?: SectionConfig[];
}

function renderSection(section: SectionConfig) {
  switch (section.type) {
    case 'markdown':
      return (
        <About
          key={section.id}
          content={section.source ? getMarkdownContent(section.source) : ''}
          title={section.title}
        />
      );
    case 'publications': {
      // limit = 0 hides the whole section; a missing limit falls back to 5.
      const limit = section.limit ?? 5;
      if (limit <= 0) return null;
      const publications = parseBibTeX(getBibtexContent('publications.bib'));
      const shown = section.filter === 'selected'
        ? publications.filter(p => p.selected)
        : publications;
      return (
        <SelectedPublications
          key={section.id}
          publications={shown.slice(0, limit)}
          figures={section.figures}
          title={section.title}
        />
      );
    }
    case 'list': {
      const newsData = section.source ? getTomlContent<{ news: NewsItem[] }>(section.source) : null;
      return (
        <News
          key={section.id}
          items={newsData?.news || []}
          title={section.title}
        />
      );
    }
    case 'services': {
      const servicesData = section.source ? getTomlContent<{ sections?: ServiceGroup[] }>(section.source) : null;
      return (
        <Services
          key={section.id}
          groups={servicesData?.sections || []}
          title={section.title}
        />
      );
    }
    case 'awards': {
      const awardsData = section.source ? getTomlContent<{ sections?: { items?: AwardItem[] }[] }>(section.source) : null;
      return (
        <Awards
          key={section.id}
          items={(awardsData?.sections || []).flatMap((group) => group.items || [])}
          title={section.title}
        />
      );
    }
    default:
      return null;
  }
}

export default function Home() {
  const config = getConfig();
  const aboutConfig = getPageConfig<AboutConfig>('about');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)] gap-6 lg:gap-8">

        {/* Profile becomes ordered grid items on mobile and one sticky 20rem column on desktop. */}
        <Profile
          author={config.author}
          social={config.social}
          researchInterests={aboutConfig?.profile?.research_interests}
        />

        <div className="order-3 space-y-6 lg:order-none">
          <section id="about" className="scroll-mt-24 space-y-6">
            {(aboutConfig?.sections || []).map(renderSection)}
          </section>
        </div>
      </div>
    </div>
  );
}
