import { ImageResponse } from 'next/og';
import { getPortfolioData } from '@/lib/portfolioStore';
import { getSiteUrl, pickHeadlineSkills } from '@/lib/siteConfig';

export const alt = 'S M Turag — Full Stack Web & Mobile Developer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Reads the portfolio data from disk, so it cannot run on the edge runtime.
export const runtime = 'nodejs';

/**
 * The social preview card, drawn from the live portfolio data so it always
 * matches the site — same palette, same type, same name and role.
 *
 * Rendered by Satori, which supports a flexbox subset of CSS: every element
 * below is an explicit flex container, spacing is margin rather than gap, and
 * colours are literal because custom properties are not resolved here.
 */
export default async function OpengraphImage() {
  const data = await getPortfolioData();

  const name = data?.personal?.name ?? 'S M Turag';
  const role = data?.personal?.titles?.[0] ?? 'Full Stack Web Developer';
  const location = data?.personal?.location ?? '';
  const domain = getSiteUrl()
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');

  const skills = pickHeadlineSkills(data, 6);

  const initials = name
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#0b0c18',
        // Satori supports a narrow gradient syntax; a plain linear ramp is
        // the reliable way to get the accent glow. Messenger and WhatsApp
        // shrink this to a small thumbnail, so the indigo has to carry far
        // enough across the frame to still read as a colour there.
        backgroundImage:
          'linear-gradient(125deg, #3d4edb 0%, #2a35a0 20%, #1a2060 44%, #11142e 70%, #0b0c18 100%)',
        padding: '64px 72px',
        fontFamily: 'sans-serif',
        borderTop: '6px solid #4f62e0',
      }}
    >
      {/* top row: mark + availability */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 64,
              height: 64,
              borderRadius: 16,
              // On the brighter end of the gradient an indigo mark on indigo
              // all but disappeared, so the mark inverts instead.
              backgroundColor: '#ffffff',
              color: '#2a35a0',
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: -1,
            }}
          >
            {initials}
          </div>
          <div
            style={{
              display: 'flex',
              marginLeft: 20,
              fontSize: 26,
              fontWeight: 600,
              color: '#edeef0',
            }}
          >
            {name}
            <span style={{ color: '#9ba9ff' }}>.</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #59606e',
            borderRadius: 999,
            padding: '10px 20px',
            fontSize: 19,
            color: '#c8cbd2',
          }}
        >
          <div
            style={{
              display: 'flex',
              width: 10,
              height: 10,
              borderRadius: 999,
              backgroundColor: '#4cc38a',
              marginRight: 12,
            }}
          />
          Available for work
        </div>
      </div>

      {/* headline */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            display: 'flex',
            fontSize: 82,
            fontWeight: 700,
            letterSpacing: -3.5,
            lineHeight: 1.05,
            color: '#edeef0',
          }}
        >
          {role}
        </div>

        {location ? (
          <div
            style={{
              display: 'flex',
              marginTop: 20,
              fontSize: 28,
              color: '#a9acb4',
            }}
          >
            {location}
          </div>
        ) : null}
      </div>

      {/* bottom row: headline skills + domain */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {skills.map((skill, i) => (
            <div
              key={skill}
              style={{
                display: 'flex',
                alignItems: 'center',
                borderRadius: 8,
                border: '1px solid #5566d8',
                backgroundColor: '#1d2660',
                color: '#c3cbff',
                padding: '8px 16px',
                marginRight: i === skills.length - 1 ? 0 : 12,
                fontSize: 20,
              }}
            >
              {skill}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', fontSize: 22, color: '#80838b' }}>{domain}</div>
      </div>
    </div>,
    size
  );
}
