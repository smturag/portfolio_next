import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';

/** Maps the icon keyword stored in the data onto the inline icon set. */
const ICON_FOR = {
  web: 'globe',
  frontend: 'layers',
  android: 'smartphone',
  mobile: 'smartphone',
  ios: 'smartphone',
  backend: 'server',
  api: 'server',
  database: 'server',
  scrapping: 'terminal',
  scraping: 'terminal',
  devops: 'terminal',
  design: 'sparkle',
};

function iconFor(service) {
  return ICON_FOR[String(service.icon ?? '').toLowerCase()] ?? 'code';
}

export default function Services({ services = [], siteSettings = {} }) {
  if (services.length === 0) return null;

  return (
    <section id="services" className="section">
      <div className="shell">
        <SectionHeading
          index="02"
          eyebrow={siteSettings.servicesSubtitle}
          title={siteSettings.servicesTitle}
          description={`${services.length} areas I work in day to day — from the first schema to the deployed build.`}
        />

        <ol className="grid gap-4 md:grid-cols-2">
          {services.map((service, i) => (
            <Reveal
              as="li"
              key={service.id}
              delay={i * 0.06}
              className="group relative flex min-h-56 flex-col justify-between overflow-hidden rounded-lg border border-line bg-surface p-6 transition-[border-color,background-color,translate] duration-200 ease-brand hover:-translate-y-0.5 hover:border-line-bold hover:bg-surface-hover lg:p-8"
            >
              {/* An outsized ghost numeral anchoring each card. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -right-2 font-display text-[7rem] leading-none font-bold tracking-tighter text-transparent transition-[color] duration-300 select-none [-webkit-text-stroke:1px_var(--n6)] group-hover:[-webkit-text-stroke-color:var(--a7)]"
              >
                {String(i + 1).padStart(2, '0')}
              </span>

              <span
                aria-hidden="true"
                className="relative grid size-11 place-items-center rounded-md border border-line-strong bg-bg-subtle text-accent-text transition-[border-color,background-color] duration-200 group-hover:border-accent-line group-hover:bg-accent-surface"
              >
                <Icon name={iconFor(service)} size="1.15rem" />
              </span>

              <div className="relative mt-6 flex flex-col gap-2">
                <h3 className="text-lg font-medium">{service.title}</h3>
                <p className="text-xs leading-relaxed text-fg-muted">{service.description}</p>
              </div>

              {/* An accent rule that wipes in from the left on hover. */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 ease-brand group-hover:scale-x-100"
              />
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
