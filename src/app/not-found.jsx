import Link from 'next/link';
import Icon from '@/components/ui/Icon';

export const metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <section className="section section-flush grid min-h-[70svh] place-items-center">
      <div className="shell grid justify-items-center gap-5 text-center">
        <span className="eyebrow">Error 404</span>
        <h1 className="text-3xl font-semibold">This page doesn&apos;t exist.</h1>
        <p className="max-w-lg text-lg leading-relaxed text-fg-muted">
          The link may be outdated, or the section may have been renamed. Everything lives on the
          home page.
        </p>
        <Link href="/" className="btn btn-primary btn-lg">
          Back to the portfolio
          <Icon name="arrowRight" />
        </Link>
      </div>
    </section>
  );
}
