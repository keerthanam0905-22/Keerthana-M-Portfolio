import { useCallback, useEffect, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import { StarDoodle, WaxSealDoodle } from '../ui/ScrapbookDoodles';
import './CertificationsView.css';

function isPdfFile(path) {
  return typeof path === 'string' && path.trim().toLowerCase().endsWith('.pdf');
}

function JuteRopeSvg({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1000 44"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {/* Soft rope shadow */}
      <path
        d="M -10 10 Q 500 40 1010 10"
        stroke="rgba(12, 2, 5, 0.42)"
        strokeWidth="5"
        strokeLinecap="round"
        transform="translate(0, 3)"
      />
      {/* Main jute rope */}
      <path
        className="cert-jute-strand"
        d="M -10 10 Q 500 40 1010 10"
        stroke="#c9a46c"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      {/* Subtle twisted twine highlight */}
      <path
        className="cert-jute-twist"
        d="M -10 10 Q 500 40 1010 10"
        stroke="rgba(255, 240, 208, 0.55)"
        strokeWidth="1.4"
        strokeDasharray="6 7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WoodenClothespin({ delay }) {
  return (
    <span
      className="cert-clothespin"
      style={{ '--pin-delay': delay }}
      aria-hidden="true"
    >
      <span className="cert-pin-top" />
      <span className="cert-pin-spring" />
      <span className="cert-pin-grip" />
    </span>
  );
}

function BotanicalSprig({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <path d="M24 60C24 40 23 22 25 6" strokeLinecap="round" />
      <path d="M24 44c-7-2-12-7-14-14 7 1 12 6 14 14z" strokeLinejoin="round" />
      <path d="M24 34c7-2 12-7 14-14-7 1-12 6-14 14z" strokeLinejoin="round" />
      <path d="M24 22c-6-2-10-6-11-12 6 1 10 5 11 12z" strokeLinejoin="round" />
    </svg>
  );
}

function DocumentPreviewIcon({ isPdf }) {
  return isPdf ? (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M9 4h12l7 7v20a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
      <path d="M21 4v7h7M12 20h12M12 25h8" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="4" y="7" width="28" height="22" rx="2.5" />
      <circle cx="12.5" cy="14.5" r="2.2" />
      <path d="M6 25l7-6.5 5 4.5 4.5-4 7.5 6" strokeLinejoin="round" />
    </svg>
  );
}

function HangingCertificate({ cert, pinDelay, dropDelay, restRot, sagOffset, onSelect }) {
  const hasFile = Boolean(cert.file && cert.file.trim());
  const pdf = isPdfFile(cert.file);

  return (
    <div
      className="cert-hanger-slot"
      style={{
        '--sag-y': sagOffset,
        '--rest-rot': restRot,
        '--drop-delay': dropDelay,
      }}
    >
      <WoodenClothespin delay={pinDelay} />

      <button
        type="button"
        className={`cert-hanging-doc cert-theme-${cert.theme || 'algorithms'}`}
        onClick={() => onSelect(cert)}
        aria-label={`View ${cert.title} certificate`}
      >
        <div className="cert-doc-top">
          <span className="cert-year-pill">{cert.year}</span>
          <WaxSealDoodle className="cert-wax-seal" />
        </div>

        <h3 className="cert-doc-title">{cert.title}</h3>

        <div className="cert-doc-issuers">
          {cert.issuerLines.map((line) => (
            <p key={line} className="cert-doc-issuer-line">
              {line}
            </p>
          ))}
        </div>

        {/* Dedicated Certificate Preview Area */}
        <div className="cert-doc-preview">
          {hasFile && !pdf ? (
            <img
              src={cert.file}
              alt={cert.fileAlt || cert.title}
              className="cert-doc-preview-img"
            />
          ) : (
            <div className="cert-doc-placeholder">
              <DocumentPreviewIcon isPdf={pdf} />
              <span className="cert-doc-placeholder-title">
                {hasFile && pdf ? 'PDF Certificate Ready' : 'Certificate File Slot'}
              </span>
              <span className="cert-doc-placeholder-sub">
                {hasFile && pdf
                  ? 'Click to open PDF preview'
                  : 'Click to view or link file'}
              </span>
            </div>
          )}
        </div>

        <span className="cert-doc-cta">View Certificate &rarr;</span>
      </button>
    </div>
  );
}

export default function CertificationsView({ certifications, accent, onBack }) {
  const [selectedCert, setSelectedCert] = useState(null);

  const handleClose = useCallback(() => {
    setSelectedCert(null);
  }, []);

  useEffect(() => {
    if (!selectedCert) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCert, handleClose]);

  const upperCerts = certifications.slice(0, 2);
  const lowerCerts = certifications.slice(2, 3);
  const selectedIsPdf = isPdfFile(selectedCert?.file);

  return (
    <div
      className="cork-surface section-page cert-page"
      data-section="certifications"
      style={accent ? { '--section-accent': accent } : undefined}
    >
      {/* Restrained Botanical & Star Scrapbook Accents */}
      <div className="cert-deco-accents" aria-hidden="true">
        <BotanicalSprig className="cert-botanical cert-botanical-left" />
        <BotanicalSprig className="cert-botanical cert-botanical-right" />
        <StarDoodle className="cert-deco-star cert-star-1" />
        <StarDoodle className="cert-deco-star cert-star-2" />
      </div>

      <div className="section-container cert-container">
        <div className="section-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBack}
          >
            <span aria-hidden="true">&uarr;</span>
            BACK TO BOARD
          </MagneticButton>

          <span className="section-badge">
            {certifications.length} Credentials
          </span>
        </div>

        {/* Centered Editorial Heading */}
        <header className="cert-cinematic-header">
          <span className="cert-hand-kicker">Verified Credentials</span>
          <h2 className="cert-cinematic-title">CERTIFICATIONS</h2>
          <svg
            className="cert-hand-underline"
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

        {/* Two-Tier Hanging Clothesline Display */}
        <div className="cert-clothesline-stage">
          {/* Upper Rope: 1. Fundamental Algorithms, 2. Computer Networks */}
          <section className="cert-rope-row cert-rope-upper" aria-label="Upper certificate clothesline">
            <JuteRopeSvg className="cert-rope-svg cert-rope-svg-1" />
            <div className="cert-rope-items cert-rope-items-two">
              {upperCerts.map((cert, idx) => (
                <HangingCertificate
                  key={cert.id}
                  cert={cert}
                  pinDelay={`${460 + idx * 140}ms`}
                  dropDelay={`${620 + idx * 170}ms`}
                  restRot={idx === 0 ? '-1.4deg' : '1.3deg'}
                  sagOffset="10px"
                  onSelect={setSelectedCert}
                />
              ))}
            </div>
          </section>

          {/* Lower Rope: 3. Ethical Hacking Workshop */}
          <section className="cert-rope-row cert-rope-lower" aria-label="Lower certificate clothesline">
            <JuteRopeSvg className="cert-rope-svg cert-rope-svg-2" />
            <div className="cert-rope-items cert-rope-items-one">
              {lowerCerts.map((cert) => (
                <HangingCertificate
                  key={cert.id}
                  cert={cert}
                  pinDelay="760ms"
                  dropDelay="940ms"
                  restRot="-0.9deg"
                  sagOffset="14px"
                  onSelect={setSelectedCert}
                />
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Large Certificate Preview Modal (Image & PDF Support) */}
      {selectedCert && (
        <div
          className="cert-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCert.title}
          onClick={handleClose}
        >
          <div
            className={`paper-card cert-modal-card cert-theme-${selectedCert.theme || 'algorithms'}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cert-modal-header">
              <div>
                <span className="cert-year-pill">{selectedCert.year}</span>
                <h3 className="cert-modal-title">{selectedCert.title}</h3>
                <p className="cert-modal-issuer">
                  {selectedCert.issuerLines.join(' · ')}
                </p>
              </div>

              <button
                type="button"
                className="cert-modal-close-btn"
                onClick={handleClose}
                aria-label="Close certificate preview"
              >
                &times;
              </button>
            </div>

            <div className="cert-modal-viewer">
              {selectedCert.file && selectedCert.file.trim() ? (
                selectedIsPdf ? (
                  <div className="cert-pdf-wrap">
                    <iframe
                      src={selectedCert.file}
                      title={selectedCert.title}
                      className="cert-modal-pdf"
                    />
                    <a
                      href={selectedCert.file}
                      target="_blank"
                      rel="noreferrer"
                      className="cert-pdf-external-link"
                    >
                      Open PDF in New Tab &rarr;
                    </a>
                  </div>
                ) : (
                  <img
                    src={selectedCert.file}
                    alt={selectedCert.fileAlt || selectedCert.title}
                    className="cert-modal-img"
                  />
                )
              ) : (
                <div className="cert-modal-empty">
                  <DocumentPreviewIcon isPdf={false} />
                  <h4>Certificate File Not Linked Yet</h4>
                  <p>
                    Add your original image or PDF file to{' '}
                    <code>public/media/certificates/</code> and set{' '}
                    <code>file</code> for <strong>{selectedCert.title}</strong>{' '}
                    in <code>src/data/certifications.js</code>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
