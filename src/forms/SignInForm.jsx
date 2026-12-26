import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { useHydrated } from '#lib/hooks.js';
import { afterTransitions } from '#lib/motion.js';
import { ANY_CODE } from '#lib/preview.js';
import { useNavContent } from '#nav/navContent.js';
import './form.css';
import './signin.css';

const EMPTY_OTP = ['', '', '', '', '', ''];

/* Deliberate pauses (not animation timings): how long "You're signed in." stays to be
   read before the form hands over, and when a form that's still around resets */
const READ_MS = 1100;
const RESET_MS = 2400;

/** Texted codes reach Indian mobiles only; everyone else signs in with an emailed code. */
const inIndia = () => {
  try {
    return /^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {
    return true;
  }
};

/** The 10 digits of an Indian mobile, forgiving a pasted +91 / 91 / 0 in front. */
const mobileDigits = (raw) => {
  const d = raw.replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  return d;
};
const mobileOk = (raw) => /^[6-9]\d{9}$/.test(mobileDigits(raw));
/** Typed something that can't be an Indian mobile (another country code, too long, wrong start). */
const looksForeign = (raw) => {
  const t = raw.trim();
  const d = mobileDigits(t);
  return (t.startsWith('+') && !t.startsWith('+91')) || d.length > 10 || /^[1-5]/.test(d);
};
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const prettyMobile = (raw) => {
  const d = mobileDigits(raw);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
};

/**
 * Quick sign-in, the same way people register for Satsang: a one-time code, then a quiet
 * confirmation. Used in the header's card and in the phone menu.
 *
 * Codes are texted to Indian mobiles only, so the first step starts on mobile in India and
 * on email elsewhere (by time zone), with the other a tap away under the field ("Use email
 * instead"). The mobile field is a +91 box beside the number's own; if what's typed can't
 * be an Indian mobile, the help line says so and the link under it is the way forward.
 * Its words are the content's (signIn: content/site/sign-in.yaml).
 *
 * Moving between steps, the current one fades where it is, then the next settles in
 * line by line (never on first mount: the card or menu brings that in). Once the code
 * is accepted, a thin clay circle and check draw themselves beside "You're signed in."
 * and only then is onSignedIn called, so the card can fold away calmly.
 *
 * Prototype only: any 6 digits are accepted as the code.
 * idPrefix keeps ids unique when two copies are on the page (header + phone menu).
 * onStepChange(step): 'start' | 'otp' | 'done', so a container can stay open through
 *   the "You're signed in." moment (the header's card does).
 */
export function SignInForm({ idPrefix = 'si', onSignedIn, onStepChange }) {
  const { signIn } = useNavContent();
  const words = signIn.form;
  const [step, setStep] = useState('start');
  // The way they chose, or else the one for where they are, known once in the browser
  const [picked, setPicked] = useState(null);
  const away = useHydrated() && !inIndia();
  const via = picked ?? (away ? 'email' : 'mobile');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  // Animate only what the person did: moves between steps, switches between mobile and email
  const [moved, setMoved] = useState(false);
  const [switched, setSwitched] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [otp, setOtp] = useState(EMPTY_OTP);
  const otpRefs = useRef([]);
  const contactRef = useRef(null);
  const stepEl = useRef(null);

  const contactOk = via === 'mobile' ? mobileOk(mobile) : emailOk(email);
  const foreign = via === 'mobile' && looksForeign(mobile);
  const otpOk = otp.every((d) => d !== '');
  const sentTo = via === 'mobile' ? prettyMobile(mobile) : email.trim();

  // Tell the container which step is on show (held in a ref, so an inline callback
  // doesn't re-run this on every render)
  const stepChanged = useRef(onStepChange);
  stepChanged.current = onStepChange;
  useEffect(() => {
    stepChanged.current?.(step);
  }, [step]);

  // Moving to another step: the current one fades where it is (signin.css), then the
  // next settles in
  const nextStep = useRef(null);
  const goStep = (next) => {
    if (leaving) return;
    nextStep.current = next;
    setLeaving(true);
  };
  useEffect(() => {
    if (!leaving) return;
    let live = true;
    // Just the step's lines fading (.signin > *), not a field's focus colour or the card
    // around the form still settling in
    const form = stepEl.current;
    const fading = (t) => t.transitionProperty === 'opacity' && t.effect.target.parentElement === form;
    afterTransitions(form, fading).then(() => {
      if (!live) return;
      setLeaving(false);
      setMoved(true);
      setStep(nextStep.current);
    });
    return () => {
      live = false;
    };
  }, [leaving]);

  // The switch itself keeps focus (arrow keys move between its halves); the hint's
  // "Use email instead" goes away once pressed, so it hands focus to the email field
  const focusContact = useRef(false);
  const choose = (next, { focus = false } = {}) => {
    if (next === via) return;
    focusContact.current = focus;
    setSwitched(true);
    setPicked(next);
  };
  useEffect(() => {
    if (!focusContact.current) return;
    focusContact.current = false;
    contactRef.current?.focus();
  }, [via]);

  // Arriving at a step: the field you need is ready for typing
  useEffect(() => {
    if (step === 'otp') otpRefs.current[0]?.focus();
    if (step === 'start' && moved) contactRef.current?.focus();
  }, [step, moved]);

  // Signed in: let the check draw and the words be read, then hand over; if this form
  // is still around afterwards (it usually isn't), be ready for next time
  const done = useRef(onSignedIn);
  done.current = onSignedIn;
  const signedInWith = useRef(sentTo);
  signedInWith.current = sentTo;
  useEffect(() => {
    if (step !== 'done') return;
    // Hands over the number or email they signed in with, shown in their card
    const handOver = setTimeout(() => done.current?.(signedInWith.current), READ_MS);
    const reset = setTimeout(() => {
      setMoved(false);
      setStep('start');
      setOtp(EMPTY_OTP);
    }, RESET_MS);
    return () => {
      clearTimeout(handOver);
      clearTimeout(reset);
    };
  }, [step]);

  const setDigit = (i, v) => {
    const digits = v.replace(/\D/g, '');
    const next = [...otp];
    if (digits.length > 1) {
      // Pasted the whole code
      digits.slice(0, 6 - i).split('').forEach((d, k) => (next[i + k] = d));
      setOtp(next);
      otpRefs.current[Math.min(i + digits.length, 5)]?.focus();
      return;
    }
    next[i] = digits;
    setOtp(next);
    if (digits && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const onOtpKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  // The form reads in the smaller body (.t-body-s); its parts wear their own roles
  const cls = ['signin', 't-body-s', moved && 'signin--enter', leaving && 'is-leaving'].filter(Boolean).join(' ');

  if (step === 'done') {
    return (
      <div key="done" ref={stepEl} className={`${cls} signin--done`} role="status">
        <svg className="signin__check" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22.5" pathLength="1" />
          <path d="M15.5 24.5l6 6 11-12" pathLength="1" />
        </svg>
        <p className="signin__done-text t-statement-s">{words.done}</p>
      </div>
    );
  }

  if (step === 'otp') {
    return (
      <form
        key="otp"
        ref={stepEl}
        className={cls}
        onSubmit={(e) => {
          e.preventDefault();
          if (otpOk) goStep('done');
        }}
      >
        <div className="field">
          <label className="t-meta t-strong" htmlFor={`${idPrefix}-otp-0`}>
            {words.codeSent} <span className="signin__to">{sentTo}</span>
          </label>
          <div className="field__otp">
            {otp.map((d, i) => (
              <input
                key={i}
                id={`${idPrefix}-otp-${i}`}
                ref={(el) => (otpRefs.current[i] = el)}
                className={d ? 'is-filled' : undefined}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                aria-label={`Digit ${i + 1}`}
                value={d}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => onOtpKey(i, e)}
              />
            ))}
          </div>
          <p className="field__help t-meta">
            {via === 'email' && `${words.emailCodeHelp} `}
            {ANY_CODE}
          </p>
        </div>
        <Button type="submit" className="signin__submit" disabled={!otpOk} iconAfter={<ArrowIcon />}>
          {words.submit}
        </Button>
        <div className="signin__links">
          <button type="button" className="signin__link t-meta t-strong" onClick={() => goStep('start')}>
            <ArrowLeft aria-hidden="true" /> {via === 'mobile' ? words.changeMobile : words.changeEmail}
          </button>
          <button type="button" className="signin__link t-meta t-strong">
            {words.resend}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      key="start"
      ref={stepEl}
      className={cls}
      onSubmit={(e) => {
        e.preventDefault();
        if (contactOk) goStep('otp');
      }}
    >
      <div key={via} className={`field ${switched ? 'signin__swap' : ''}`}>
        {via === 'mobile' ? (
          <>
            <label className="t-meta t-strong" htmlFor={`${idPrefix}-mobile`}>
              {words.mobile}
            </label>
            <div className="signin__tel">
              <span className="signin__prefix" aria-hidden="true">
                +91
              </span>
              <input
                ref={contactRef}
                id={`${idPrefix}-mobile`}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder={words.mobileExample}
                aria-describedby={`${idPrefix}-help`}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </div>
            <p key={foreign ? 'foreign' : 'ok'} id={`${idPrefix}-help`} className={`field__help t-meta ${foreign ? 'signin__hint' : ''}`} aria-live="polite">
              {foreign ? words.mobileForeign : words.mobileHelp}
            </p>
          </>
        ) : (
          <>
            <label className="t-meta t-strong" htmlFor={`${idPrefix}-email`}>
              {words.email}
            </label>
            <input
              ref={contactRef}
              id={`${idPrefix}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={words.emailExample}
              aria-describedby={`${idPrefix}-help`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p id={`${idPrefix}-help`} className="field__help t-meta">
              {words.emailHelp}
            </p>
          </>
        )}
        {/* Codes are texted to Indian mobiles only, so the other way is always one tap away */}
        <button
          type="button"
          className="signin__link signin__switch t-meta t-strong"
          onClick={() => choose(via === 'mobile' ? 'email' : 'mobile', { focus: true })}
        >
          {via === 'mobile' ? words.useEmail : words.useMobile} <ArrowRight aria-hidden="true" />
        </button>
      </div>

      <Button type="submit" className="signin__submit" disabled={!contactOk} iconAfter={<ArrowIcon />}>
        {words.sendCode}
      </Button>
      {signIn.links.length > 0 && (
        <p className="signin__legal t-meta">
          {signIn.agree}{' '}
          {signIn.links.map((l, i) => (
            <Fragment key={l.href}>
              {i > 0 && (i === signIn.links.length - 1 ? ' and ' : ', ')}
              <a href={l.href}>{l.label}</a>
            </Fragment>
          ))}
          .
        </p>
      )}
    </form>
  );
}
