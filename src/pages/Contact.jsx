import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Field from '../components/Field';
import { sendContactMessage } from '../lib/services/contact';
import { assetUrl, STORE } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';

const INITIAL_FORM = { name: '', email: '', message: '' };

function validateContact(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Enter your name so we know who to reply to.';
  else if (form.name.trim().length < 2) errors.name = 'Enter your full name.';

  if (!form.email.trim()) errors.email = 'Enter your email address so we can reply.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = 'Enter a valid email address.';

  if (!form.message.trim()) errors.message = 'Tell us a little about your question.';
  else if (form.message.trim().length < 10) errors.message = 'Add a little more detail (at least 10 characters).';

  return errors;
}

export default function Contact() {
  useDocumentTitle('Contact | Runekrest');
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [formStatus, setFormStatus] = useState('idle'); // idle | sending | success
  const [submitError, setSubmitError] = useState('');
  const resetTimer = useRef(null);

  useEffect(
    () => () => {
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

    try {
      await sendContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        message: formData.message.trim(),
      });
      setFormStatus('success');
      resetTimer.current = setTimeout(() => {
        setFormData(INITIAL_FORM);
        setFormStatus('idle');
      }, 6000);
    } catch (err) {
      setFormStatus('idle');
      setSubmitError(err?.message || 'Message could not be sent. Check your connection and try again.');
    }
  };

  return (
    <main className="page-shell relative z-10 pb-24 pt-28 md:pt-36">
      {/* Page header */}
      <section className="mb-12 border-b border-glass-stroke pb-10">
        <div className="max-w-2xl">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.05] text-on-surface md:text-6xl">Get in touch</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-on-surface-variant">
            Questions about specifications, an order or a project? Send us a message and we’ll reply within two
            business days. Order questions may already be answered in the{' '}
            <Link
              to="/support"
              className="text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-150 hover:decoration-primary"
            >
              field manual
            </Link>
            .
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Contact form */}
        <div className="panel p-8 lg:col-span-7 md:p-12">
          <h2 className="mb-8 font-display text-2xl text-on-surface md:text-3xl">Send a message</h2>

          {formStatus === 'idle' && (
            <form onSubmit={handleSubmit} noValidate className="space-y-8">
              <Field
                id="contact-name"
                name="name"
                label="Name"
                value={formData.name}
                onChange={handleInputChange('name')}
                placeholder="Your name"
                autoComplete="name"
                required
                error={errors.name}
              />

              <Field
                id="contact-email"
                name="email"
                label="Email address"
                type="email"
                value={formData.email}
                onChange={handleInputChange('email')}
                placeholder="you@example.com"
                autoComplete="email"
                required
                error={errors.email}
              />

              <Field
                id="contact-message"
                name="message"
                as="textarea"
                label="Message"
                value={formData.message}
                onChange={handleInputChange('message')}
                placeholder="How can we help?"
                rows={4}
                required
                error={errors.message}
              />

              {submitError ? (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3.5"
                >
                  <span className="material-symbols-outlined shrink-0 text-lg text-danger">error</span>
                  <p className="text-sm leading-relaxed text-danger">{submitError}</p>
                </div>
              ) : null}

              <button type="submit" className="btn-primary">
                Send message
                <span className="material-symbols-outlined text-base">send</span>
              </button>
            </form>
          )}

          {formStatus === 'sending' && (
            <div className="py-24 text-center" role="status" aria-live="polite">
              <span className="material-symbols-outlined mb-4 block text-3xl text-outline">mail</span>
              <p className="text-base text-on-surface">Sending your message…</p>
            </div>
          )}

          {formStatus === 'success' && (
            <div className="py-24 text-center" role="status" aria-live="polite">
              <span className="material-symbols-outlined mb-4 block text-5xl text-primary">check_circle</span>
              <h3 className="mb-3 font-display text-2xl text-on-surface">Message sent</h3>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-on-surface-variant">
                Thanks — we’ve received your message and will reply to your email within two business days.
              </p>
              <div className="pt-6">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 text-sm text-primary transition-colors duration-150 hover:text-on-surface"
                >
                  Browse the shop
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Studio details */}
        <div className="flex flex-col gap-8 lg:col-span-5">
          <div className="panel p-8">
            <div className="mb-4 flex items-center gap-2 text-outline">
              <span className="material-symbols-outlined text-xl">location_on</span>
              <h3 className="text-sm font-medium text-on-surface">Studio</h3>
            </div>
            <p className="font-display text-2xl text-on-surface">Runekrest</p>
            <p className="mt-2 text-base text-on-surface-variant">Lofoten Archipelago, Northern Norway</p>
          </div>

          <div className="panel p-8">
            <div className="mb-6 flex items-center gap-2 text-outline">
              <span className="material-symbols-outlined text-xl">alternate_email</span>
              <h3 className="text-sm font-medium text-on-surface">Direct contact</h3>
            </div>
            <ul className="space-y-4">
              <li className="flex items-center justify-between gap-4 border-b border-glass-stroke pb-3">
                <span className="text-sm text-on-surface-variant">General</span>
                <a
                  href={`mailto:${STORE.email}`}
                  className="text-sm text-on-surface transition-colors duration-150 hover:text-primary"
                >
                  {STORE.email}
                </a>
              </li>
              <li className="flex items-center justify-between gap-4 border-b border-glass-stroke pb-3">
                <span className="text-sm text-on-surface-variant">Engineering</span>
                <a
                  href="mailto:forge@runekrest.no"
                  className="text-sm text-on-surface transition-colors duration-150 hover:text-primary"
                >
                  forge@runekrest.no
                </a>
              </li>
              <li className="flex items-center justify-between gap-4">
                <span className="text-sm text-on-surface-variant">Phone</span>
                <a
                  href="tel:+4740000000"
                  className="text-sm text-on-surface transition-colors duration-150 hover:text-primary"
                >
                  +47 400 00 000
                </a>
              </li>
            </ul>
            <p className="mt-6 border-t border-glass-stroke pt-5 text-sm text-outline">
              We reply within two business days.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-glass-stroke">
            <img
              alt="Foggy cliffs in Northern Norway"
              className="aspect-video w-full object-cover"
              loading="lazy"
              src={assetUrl('/images/contact-cliffs.jpg')}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
