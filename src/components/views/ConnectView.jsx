import { useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import PushPin from '../ui/PushPin';
import { CurvedArrowDoodle } from '../ui/ScrapbookDoodles';
import TiltCard from '../ui/TiltCard';
import './ConnectView.css';

function StarburstSvg({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20 1l4.2 11.4L36 8.2l-6.6 10.2L39 24l-11.8 1.6L29 37l-9-8-9 8 1.8-11.4L1 24l9.6-5.6L4 8.2l11.8 4.2z" />
    </svg>
  );
}

function ConnectIcon({ id }) {
  if (id === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 11v5M8 8v.01M12 16v-5m0 2a2.5 2.5 0 0 1 5 0v3" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'github') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path
          d="M9 19c-4 1.5-4-2-6-2.5m12 4.5v-3.5c0-1 .3-1.8.9-2.3 3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.1-.4-3.7 1.4a12.8 12.8 0 0 0-6.8 0C6.4 2.9 5.3 3.3 5.3 3.3a4.8 4.8 0 0 0-.1 3.6A5.2 5.2 0 0 0 3.8 10.5c0 5.2 3.1 6.4 6.1 6.7.6.5.9 1.3.9 2.3V21"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'portfolio') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const CARD_VARIANTS = {
  email: {
    shapeClass: 'connect-shape-rounded-pink',
    x: '-80px',
    y: '-95px',
    rot: '-12deg',
    settleRot: '-1.1deg',
    delay: '220ms',
    duration: '600ms',
  },
  linkedin: {
    shapeClass: 'connect-shape-cutout-lavender',
    x: '110px',
    y: '-75px',
    rot: '11deg',
    settleRot: '1.2deg',
    delay: '310ms',
    duration: '720ms',
  },
  github: {
    shapeClass: 'connect-shape-arch-sage',
    x: '-90px',
    y: '95px',
    rot: '10deg',
    settleRot: '0.8deg',
    delay: '390ms',
    duration: '660ms',
  },
  portfolio: {
    shapeClass: 'connect-shape-ticket-peach',
    x: '120px',
    y: '85px',
    rot: '-11deg',
    settleRot: '-1.3deg',
    delay: '470ms',
    duration: '780ms',
  },
};

export default function ConnectView({ profile, accent, onBack }) {
  const { connect } = profile;
  const [copied, setCopied] = useState(false);

  const emailLink = connect.links.find((item) => item.id === 'email');

  const handleCopyEmail = async () => {
    if (!emailLink?.value || !navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(emailLink.value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be restricted in non-HTTPS contexts
    }
  };

  return (
    <div
      className="cork-surface section-page connect-page"
      data-section="connect"
      style={accent ? { '--section-accent': accent } : undefined}
    >
      {/* Decorative Tossed Paper Cut-outs Around the Composition */}
      <div className="connect-deco-layer" aria-hidden="true">
        <span className="connect-deco-circle connect-deco-sage" />
        <span className="connect-deco-circle connect-deco-peach" />
        <span className="connect-deco-pill connect-deco-pink">Say Hi!</span>
        <StarburstSvg className="connect-deco-starburst connect-starburst-mustard" />
        <StarburstSvg className="connect-deco-starburst connect-starburst-lavender" />
      </div>

      <div className="section-container connect-container">
        <div className="section-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBack}
          >
            <span aria-hidden="true">&uarr;</span>
            BACK TO BOARD
          </MagneticButton>

          <span className="section-badge">{connect.location}</span>
        </div>

        {/* Focal-Point Heading with Pill Kicker & Starbursts */}
        <header className="connect-cinematic-header">
          <StarburstSvg className="connect-header-sparkle connect-sparkle-left" />
          <StarburstSvg className="connect-header-sparkle connect-sparkle-right" />
          <span className="connect-hand-kicker">Say Hello &amp; Connect</span>
          <h2 className="connect-cinematic-title">LET&apos;S CONNECT</h2>
          <svg
            className="connect-hand-underline"
            viewBox="0 0 290 18"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 12C76 4 204 3 284 11"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
        </header>

        <div className="connect-stage">
          <div className="connect-horizontal-spread">
            {/* Irregular Cream Paper Cut-out Invite Card */}
            <aside className="paper-card connect-invite-card">
              <PushPin />
              <StarburstSvg className="connect-invite-star" />
              <span className="connect-invite-pill">
                Always happy to chat ~
              </span>
              <h3 className="connect-invite-title">Open to Conversations</h3>
              <p className="connect-invite-body">{connect.intro}</p>

              {emailLink && (
                <div className="connect-copy-stack">
                  <MagneticButton
                    type="button"
                    className="copy-email-btn"
                    onClick={handleCopyEmail}
                  >
                    {copied ? 'Copied Email!' : `Copy ${emailLink.value}`}
                  </MagneticButton>
                  <CurvedArrowDoodle className="connect-arrow-doodle" />
                </div>
              )}

              <span className="hand-signature">&mdash; {profile.name}</span>
            </aside>

            {/* Four Distinctly Shaped & Coloured Contact Elements */}
            <div className="connect-links-grid">
              {connect.links.map((link, index) => {
                const isExternal = link.href.startsWith('http');
                const isPdf = link.href.toLowerCase().endsWith('.pdf');
                const opensNewTab = isExternal || isPdf;
                const variant = CARD_VARIANTS[link.id] || CARD_VARIANTS.email;

                return (
                  <TiltCard
                    key={link.id}
                    as="a"
                    maxDeg={5}
                    className={`paper-card connect-card connect-card-toss ${variant.shapeClass}`}
                    style={{
                      '--toss-x': variant.x,
                      '--toss-y': variant.y,
                      '--toss-rot': variant.rot,
                      '--settle-rot': variant.settleRot,
                      '--toss-delay': variant.delay,
                      '--toss-duration': variant.duration,
                      '--icon-delay': `${280 + index * 90}ms`,
                    }}
                    href={link.href}
                    target={opensNewTab ? '_blank' : undefined}
                    rel={opensNewTab ? 'noopener noreferrer' : undefined}
                    aria-label={
                      opensNewTab
                        ? `${link.label}: ${link.value} (opens in a new tab)`
                        : `${link.label}: ${link.value}`
                    }
                  >
                    <PushPin />
                    <div className="connect-card-head">
                      <span className="connect-icon-badge">
                        <ConnectIcon id={link.id} />
                      </span>
                      <h3>{link.label}</h3>
                    </div>
                    <p>{link.description}</p>
                    <div className="connect-value">{link.value}</div>
                    <span className="connect-cta">
                      {isPdf
                        ? 'View Resume ->'
                        : isExternal
                          ? 'Open Profile ->'
                          : 'Send Message ->'}
                    </span>
                  </TiltCard>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
