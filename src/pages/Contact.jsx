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
      <section className="mb-12 grid grid-cols-1 gap-6 border-b border-ink pb-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <h1 className="font-display text-display font-medium leading-[1.02] text-ink">Get in touch.</h1>
        </div>
        <p className="max-w-xl text-base leading-relaxed text-muted lg:col-span-6">
          Questions about specifications, an order or a repair? Send us a message and we’ll reply within two business
          days. Order questions may already be answered in the{' '}
          <Link
            to="/support"
            className="text-ink underline decoration-accent underline-offset-4 transition-colors duration-150 hover:text-accent"
          >
            maker’s promise
          </Link>
          .
        </p>
      </section>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 xl:gap-14">
        {/* Contact form */}
        <div className="border-t border-ink pt-6 lg:col-span-7">
          <h2 className="mb-8 font-display text-3xl font-medium leading-tight text-ink">Send a message</h2>

          {formStatus === 'idle' && (
            <form onSubmit={handleSubmit} noValidate className="space-y-7">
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
                rows={5}
                required
                error={errors.message}
              />

              {submitError ? (
                <div role="alert" className="border-l-2 border-danger bg-paper-2 px-4 py-3.5">
                  <p className="text-sm leading-relaxed text-danger">{submitError}</p>
                </div>
              ) : null}

              <button type="submit" className="btn-primary">
                Send message
              </button>
            </form>
          )}

          {formStatus === 'sending' && (
            <div className="py-20" role="status" aria-live="polite">
              <p className="font-display text-2xl text-ink">Sending your message…</p>
            </div>
          )}

          {formStatus === 'success' && (
            <div className="py-16" role="status" aria-live="polite">
              <h3 className="font-display text-3xl text-ink">Message sent</h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-muted">
                Thanks. We’ve received your message and will reply to your email within two business days.
              </p>
              <div className="mt-6">
                <Link to="/shop" className="btn-quiet">
                  Browse the collection
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Studio details */}
        <div className="flex flex-col gap-8 lg:col-span-5">
          <dl className="ledger">
            <div className="ledger__row grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4">
              <dt className="text-sm font-semibold text-ink sm:col-span-4">Studio</dt>
              <dd className="text-sm leading-relaxed text-muted sm:col-span-8">
                Runekrest
                <br />
                Lofoten, Northern Norway
              </dd>
            </div>
            <div className="ledger__row grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4">
              <dt className="text-sm font-semibold text-ink sm:col-span-4">General & orders</dt>
              <dd className="text-sm leading-relaxed sm:col-span-8">
                <a
                  href={`mailto:${STORE.email}`}
                  className="text-ink underline decoration-accent underline-offset-4 transition-colors duration-150 hover:text-accent"
                >
                  {STORE.email}
                </a>
              </dd>
            </div>
            <div className="ledger__row grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4">
              <dt className="text-sm font-semibold text-ink sm:col-span-4">Repairs & warranty</dt>
              <dd className="text-sm leading-relaxed sm:col-span-8">
                <a
                  href="mailto:support@runekrest.no"
                  className="text-ink underline decoration-accent underline-offset-4 transition-colors duration-150 hover:text-accent"
                >
                  support@runekrest.no
                </a>
              </dd>
            </div>
            <div className="ledger__row grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4">
              <dt className="text-sm font-semibold text-ink sm:col-span-4">Response</dt>
              <dd className="text-sm leading-relaxed text-muted sm:col-span-8">Within two business days</dd>
            </div>
          </dl>

          <figure>
            <div className="aspect-[4/3] overflow-hidden border border-rule">
              <img
                className="photo-mono h-full w-full object-cover"
                src={assetUrl('/images/soldering.jpg')}
                alt="An early soldering iron resting on a workbench beside small tools"
                loading="lazy"
                width="1920"
                height="1280"
              />
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed text-muted">
              Bench tools, studio archive. Photograph by Doug butler, CC BY-SA 4.0.
            </figcaption>
          </figure>
        </div>
      </div>
    </main>
  );
}
