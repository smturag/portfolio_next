import Link from 'next/link';
import Icon from '@/components/ui/Icon';

export const metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <section
      className="section section--flush"
      style={{ minHeight: '70svh', display: 'grid', placeItems: 'center' }}
    >
      <div
        className="shell"
        style={{ textAlign: 'center', display: 'grid', gap: '1.25rem', justifyItems: 'center' }}
      >
        <span className="eyebrow">Error 404</span>
        <h1 style={{ fontSize: 'var(--step-4)' }}>This page doesn&apos;t exist.</h1>
        <p className="lead" style={{ maxWidth: '32rem' }}>
          The link may be outdated, or the section may have been renamed. Everything lives on the
          home page.
        </p>
        <Link href="/" className="btn btn--primary btn--lg">
          <Icon name="arrowRight" />
          Back to the portfolio
        </Link>
      </div>
    </section>
  );
}
