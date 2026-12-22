import { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORIES, OCCASIONS } from '../data/catalog';
import { customOrderMessage, waLink } from '../lib/whatsapp';
import { FadeUp, RevealLines, WhatsAppIcon } from './ui';

const EMPTY = { name: '', category: '', occasion: '', details: '', reference: '' };

const STEPS = [
  { t: 'Share your idea', d: 'Fill in the form: who it’s for, the occasion and what you imagine.' },
  { t: 'Chat on WhatsApp', d: 'Your request opens in WhatsApp. Press send and we’ll talk through the details.' },
  { t: 'Handcrafted for you', d: 'Your gift is made by hand, with care in every little detail.' },
];

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Please tell us your name.';
  if (!v.category) e.category = 'Please choose a category.';
  if (!v.occasion) e.occasion = 'Please choose an occasion.';
  if (v.details.trim().length < 10) e.details = 'Please describe your idea in a few words (at least 10 characters).';
  return e;
}

export default function CustomOrder({ prefill }) {
  const uid = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState(null); // { link }

  useEffect(() => {
    if (prefill) {
      setValues((v) => ({ ...v, category: prefill.category || v.category, reference: prefill.reference || '' }));
      setStatus(null);
    }
  }, [prefill]);

  const set = (field) => (e) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    if (touched[field]) setErrors(validate(next));
  };
  const blur = (field) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(values));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, category: true, occasion: true, details: true });
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const link = waLink(
      customOrderMessage({
        name: values.name.trim(),
        category: values.category,
        occasion: values.occasion,
        details: values.details.trim(),
        reference: values.reference,
      })
    );
    window.open(link, '_blank', 'noopener,noreferrer');
    setStatus({ link });
  };

  const field = (name) => ({
    id: `${uid}-${name}`,
    name,
    value: values[name],
    onChange: set(name),
    onBlur: blur(name),
    'aria-invalid': !!(touched[name] && errors[name]),
    'aria-describedby': touched[name] && errors[name] ? `${uid}-${name}-err` : undefined,
  });

  const renderError = (name) => (
    <AnimatePresence>
      {touched[name] && errors[name] && (
        <motion.span
          id={`${uid}-${name}-err`}
          className="field-error"
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {errors[name]}
        </motion.span>
      )}
    </AnimatePresence>
  );

  return (
    <section id="custom" className="section custom">
      <div className="container custom-grid">
        <div className="custom-copy">
          <FadeUp as="p" className="eyebrow">
            Custom Orders
          </FadeUp>
          <RevealLines lines={[<>Have Something</>, <>Special <em className="accent">in Mind?</em></>]} className="display-2" />
          <FadeUp as="p" className="section-intro" delay={0.15}>
            Tell us your idea. We would love to turn your imagination into something beautiful.
          </FadeUp>

          <ol className="steps">
            {STEPS.map((s, i) => (
              <FadeUp as="li" key={s.t} delay={0.2 + i * 0.1}>
                <span className="step-num">{i + 1}</span>
                <div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </FadeUp>
            ))}
          </ol>
        </div>

        <FadeUp className="form-card" delay={0.1}>
          <form onSubmit={onSubmit} noValidate aria-label="Custom gift request">
            {values.reference && (
              <div className="form-ref">
                <span>
                  Inspired by: <strong>{values.reference}</strong>
                </span>
                <button type="button" className="link-reset" onClick={() => setValues((v) => ({ ...v, reference: '' }))} aria-label="Remove inspiration product">
                  ✕
                </button>
              </div>
            )}

            <label className="field">
              <span className="field-label">Your Name</span>
              <input type="text" autoComplete="name" placeholder="e.g. Ananya" {...field('name')} />
              {renderError("name")}
            </label>

            <div className="form-row">
              <label className="field">
                <span className="field-label">Product Category</span>
                <select {...field('category')}>
                  <option value="" disabled>
                    Choose a category
                  </option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="Not sure yet">Not sure yet</option>
                </select>
                {renderError("category")}
              </label>
              <label className="field">
                <span className="field-label">Occasion</span>
                <select {...field('occasion')}>
                  <option value="" disabled>
                    Choose an occasion
                  </option>
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                {renderError("occasion")}
              </label>
            </div>

            <label className="field">
              <span className="field-label">Describe Your Idea</span>
              <textarea
                rows={5}
                placeholder="Colours, names or words to include, size, how many pieces, when you need it…"
                {...field('details')}
              />
              {renderError("details")}
            </label>

            <button type="submit" className="btn btn-wa btn-block">
              <WhatsAppIcon /> Send Your Custom Request
            </button>
            <p className="form-hint">This opens WhatsApp with your message ready. Your request is shared once you press send there.</p>

            <AnimatePresence>
              {status && (
                <motion.div
                  className="form-status"
                  role="status"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <p>
                    <strong>Almost there!</strong> WhatsApp should now be open with your request written out. Just
                    press <em>send</em> to share it with us.
                  </p>
                  <a href={status.link} target="_blank" rel="noopener noreferrer">
                    WhatsApp didn’t open? Tap here
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </FadeUp>
      </div>
    </section>
  );
}
