import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Field from '../components/Field';
import { sendContactMessage } from '../lib/services/contact';
import { assetUrl, STORE } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';

const INITIAL_FORM = { name: '', email: '', message: '' };

function validateContact(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Identify yourself so we know who to answer.';
  else if (form.name.trim().length < 2) errors.name = 'Enter your full name.';

  if (!form.email.trim()) errors.email = 'An email address is required for the reply.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = 'Enter a valid email address.';

  if (!form.message.trim()) errors.message = 'Describe the query so we can route it to the right forge.';
  else if (form.message.trim().length < 10) errors.message = 'Add a little more detail (at least 10 characters).';

  return errors;
}

export default function Contact() {
  useDocumentTitle('Contact | Runekrest');
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [formStatus, setFormStatus] = useState('idle'); // idle | sending | success
  const [submitError, setSubmitError] = useState('');
  const [progress, setProgress] = useState(0);
  const progressTimer = useRef(null);
  const resetTimer = useRef(null);

  useEffect(
    () => () => {
      if (progressTimer.current) clearInterval(progressTimer.current);
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const handleInputChange = (field) => (event) => {
    const { value } = event.target;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (formStatus === 'sending') return;

    const nextErrors = validateContact(formData);
    setErrors(nextErrors);
    const errorFields = Object.keys(nextErrors);
    if (errorFields.length > 0) {
      document.getElementById(`contact-${errorFields[0]}`)?.focus();
      return;
    }

    setSubmitError('');
    setFormStatus('sending');
    setProgress(8);
    progressTimer.current = setInterval(() => {
      setProgress((prev) => (prev >= 90 ? 90 : prev + 8));
    }, 240);

    try {
      await sendContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        message: formData.message.trim(),
      });
      setProgress(100);
      setFormStatus('success');
      resetTimer.current = setTimeout(() => {
        setFormData(INITIAL_FORM);
        setFormStatus('idle');
        setProgress(0);
      }, 6000);
    } catch (err) {
      setFormStatus('idle');
      setSubmitError(err?.message || 'Transmission failed. Check your connection and try again.');
    } finally {
      if (progressTimer.current) {
        clearInterval(progressTimer.current);
        progressTimer.current = null;
      }
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Background elements */}
      <div className="fixed inset-0 technical-grid z-0 pointer-events-none"></div>
      <div className="parchment-texture z-0 pointer-events-none"></div>

      <main className="relative z-10 pt-32 pb-20 px-6 md:px-margin-desktop max-w-container-max mx-auto">
        {/* Page Hero */}
        <section className="mb-16 md:mb-24">
          <div className="flex flex-col md:flex-row items-baseline gap-4 mb-8">
            <span className="font-label-technical text-[10px] md:text-xs text-primary select-none">
              COMMUNICATION_PROTOCOL.v4
            </span>
            <div className="h-[1px] flex-grow bg-glass-stroke relative select-none">
              <div className="absolute right-0 -top-1 w-2 h-2 border border-primary rotate-45"></div>
            </div>
          </div>
          <h1 className="font-headline-lg text-3xl md:text-5xl text-on-surface mb-4 select-none">
            Establishing a Connection
          </h1>
          <p className="font-body-md text-on-surface-variant max-w-2xl leading-relaxed text-sm md:text-base">
            Whether you seek technical specifications for our forged instruments or wish to discuss the intersection of
            ancient methodology and modern engineering, our terminal is open. Order questions? The{' '}
            <Link
              to="/support"
              className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >
              Field Manual
            </Link>{' '}
            answers most dispatch, return and warranty queries immediately.
          </p>
        </section>

        {/* Bento Contact Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Form Card */}
          <div className="lg:col-span-7 glass-panel p-8 md:p-12 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 font-label-technical text-[10px] text-outline opacity-30 select-none">
              43.2°N // 12.8°E
            </div>

            <h2 className="font-headline-lg text-2xl md:text-3xl text-on-surface mb-8 select-none">Inquire</h2>

            {formStatus === 'idle' && (
              <form onSubmit={handleSubmit} noValidate className="space-y-9">
                <Field
                  id="contact-name"
                  name="name"
                  label="Operator Name"
                  value={formData.name}
                  onChange={handleInputChange('name')}
                  placeholder="Identity string..."
                  autoComplete="name"
                  required
                  error={errors.name}
                />

                <Field
                  id="contact-email"
                  name="email"
                  label="Signal Address"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                  placeholder="email@domain.sys"
                  autoComplete="email"
                  required
                  error={errors.email}
                />

                <Field
                  id="contact-message"
                  name="message"
                  as="textarea"
                  label="Message Payload"
                  value={formData.message}
                  onChange={handleInputChange('message')}
                  placeholder="Enter query parameters..."
                  rows={4}
                  required
                  error={errors.message}
                />

                {submitError ? (
                  <div role="alert" className="flex items-start gap-3 border border-danger/40 bg-danger/10 px-4 py-3.5">
                    <span className="material-symbols-outlined text-danger text-lg shrink-0">error</span>
                    <p className="font-label-technical text-[10px] text-danger leading-relaxed tracking-wide">
                      {submitError}
                    </p>
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="group relative px-8 py-4 bg-transparent border border-primary text-primary font-label-technical text-xs tracking-widest hover:bg-primary hover:text-obsidian-deep transition-all duration-300 flex items-center gap-4"
                >
                  TRANSMIT_DATA
                  <span className="material-symbols-outlined text-[18px] select-none" data-icon="send">
                    send
                  </span>
                </button>
              </form>
            )}

            {formStatus === 'sending' && (
              <div className="py-24 text-center space-y-6" role="status" aria-live="polite">
                <span className="font-label-technical text-primary tracking-[0.3em] block animate-pulse">
                  TRANSMITTING PACKETS...
                </span>
                <div className="w-full bg-surface-container-low border border-glass-stroke h-2 max-w-sm mx-auto overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="font-label-technical text-[10px] text-outline/50">
                  {progress}% SENT // SECURE_SOCKET_VERIFIED
                </p>
              </div>
            )}

            {formStatus === 'success' && (
              <div className="py-24 text-center space-y-4" role="status" aria-live="polite">
                <span className="material-symbols-outlined text-6xl text-primary animate-bounce select-none">
                  check_circle
                </span>
                <h3 className="font-headline-lg text-2xl text-primary">TRANSMISSION_COMPLETE</h3>
                <p className="font-label-technical text-xs text-on-surface-variant max-w-md mx-auto leading-relaxed">
                  Operator packet received. Encryption pipeline stable. A representative will signal back on your
                  provided node address.
                </p>
                <div className="pt-6">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 font-label-technical text-[10px] uppercase tracking-widest text-primary hover:opacity-80 transition-opacity"
                  >
                    Browse the archives
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Brand Info Sidebar */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            {/* Coordinates Card */}
            <div className="glass-panel p-8 flex flex-col justify-between min-h-[240px]">
              <div>
                <div className="flex items-center gap-2 mb-4 select-none">
                  <span className="material-symbols-outlined text-primary text-xl select-none" data-icon="location_on">
                    location_on
                  </span>
                  <h3 className="font-label-technical text-xs text-primary">PHYSICAL_STATION</h3>
                </div>
                <p className="font-headline-lg text-[24px] text-on-surface mb-2 select-none">The Iron Vault</p>
                <p className="font-body-md text-on-surface-variant text-sm md:text-base">
                  Lofoten Archipelago, Northern Norway
                </p>
                <p className="font-label-technical text-primary mt-4 tracking-widest text-xs select-none">
                  68° 11&apos; 57&quot; N / 13° 28&apos; 22&quot; E
                </p>
              </div>
              <div className="mt-8 border-t border-glass-stroke pt-4 flex justify-between font-label-technical text-[10px] text-outline select-none">
                <span>ELEVATION: 12M</span>
                <span>STATUS: ACTIVE</span>
              </div>
            </div>

            {/* Digital Identity Card */}
            <div className="glass-panel p-8">
              <div className="flex items-center gap-2 mb-6 select-none">
                <span className="material-symbols-outlined text-primary text-xl select-none" data-icon="alternate_email">
                  alternate_email
                </span>
                <h3 className="font-label-technical text-xs text-primary">DIGITAL_STRATA</h3>
              </div>
              <ul className="space-y-4">
                <li className="flex justify-between items-center group border-b border-glass-stroke/10 pb-2">
                  <span className="font-body-md text-on-surface-variant text-sm">Primary Interface</span>
                  <a
                    href={`mailto:${STORE.email}`}
                    className="font-label-technical text-xs text-on-surface group-hover:text-primary transition-colors"
                  >
                    {STORE.email}
                  </a>
                </li>
                <li className="flex justify-between items-center group border-b border-glass-stroke/10 pb-2">
                  <span className="font-body-md text-on-surface-variant text-sm">Engineering Dept</span>
                  <a
                    href="mailto:forge@runekrest.no"
                    className="font-label-technical text-xs text-on-surface group-hover:text-primary transition-colors"
                  >
                    forge@runekrest.no
                  </a>
                </li>
                <li className="flex justify-between items-center group">
                  <span className="font-body-md text-on-surface-variant text-sm">Secure Line</span>
                  <a
                    href="tel:+4740000000"
                    className="font-label-technical text-xs text-on-surface group-hover:text-primary transition-colors"
                  >
                    +47 400 00 000
                  </a>
                </li>
              </ul>
              <p className="mt-6 pt-5 border-t border-glass-stroke/30 font-label-technical text-[9px] text-outline/70 uppercase tracking-[0.18em] leading-relaxed">
                Response window // 2 business days
              </p>
            </div>

            {/* Atmospheric Visual */}
            <div className="relative overflow-hidden aspect-video border border-glass-stroke grayscale hover:grayscale-0 transition-all duration-700">
              <img
                alt="Atmospheric view of foggy cliffs in Northern Norway"
                className="w-full h-full object-cover"
                loading="lazy"
                src={assetUrl('/images/contact-cliffs.jpg')}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep/80 to-transparent"></div>
              <div className="absolute bottom-4 left-4 font-label-technical text-[10px] text-primary select-none">
                CAPTURE_STATION_04
              </div>
            </div>
          </div>
        </div>

        {/* Decorative divider */}
        <div className="my-24 h-[1px] w-full bg-glass-stroke relative select-none">
          <div className="absolute left-0 -top-1 w-10 h-2 flex gap-1">
            <div className="w-[2px] h-full bg-primary"></div>
            <div className="w-[2px] h-full bg-primary/40"></div>
            <div className="w-[2px] h-full bg-primary/20"></div>
          </div>
          <div className="absolute right-0 -top-4 font-label-technical text-primary text-[8px] md:text-[10px] tracking-widest">
            RUNIC_ENCODING_PROTOCOL_STABLE
          </div>
        </div>
      </main>
    </div>
  );
}
