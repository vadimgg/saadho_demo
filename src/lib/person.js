import { COUNTRIES, DIAL, likelyCountry } from './countries.js';

export const PERSON_FIELDS = ['name', 'email', 'phone', 'city', 'country'];
const DIAL_CODES = new Set(Object.values(DIAL));
const MAIN_COUNTRIES = { 1: 'US', 7: 'RU' };

export function initialPerson() {
  const country = likelyCountry();
  return { name: '', email: '', phone: '', city: '', country, dial: country || 'IN', ownDial: false };
}

export function withPersonField(person, key, value) {
  if (key === 'dial') return { ...person, dial: value, ownDial: true };
  if (key === 'country' && !person.ownDial && DIAL[value]) return { ...person, country: value, dial: value };
  return { ...person, [key]: value };
}

export function tidyPhone(person) {
  let { dial, ownDial } = person;
  let phone = person.phone.trim().replace(/^00/, '+');
  if (phone.startsWith('+')) {
    const digits = phone.slice(1).replace(/\D/g, '');
    const code = [3, 2, 1].map((n) => digits.slice(0, n)).find((prefix) => DIAL_CODES.has(prefix));
    if (code) {
      if (DIAL[dial] !== code) dial = MAIN_COUNTRIES[code] ?? COUNTRIES.find((country) => country.dial === code).iso;
      ownDial = true;
      phone = phone.replace(new RegExp(`^\\+\\D*${[...code].join('\\D*')}\\D*`), '');
    }
  }
  if (dial === 'IN' && !phone.startsWith('+')) {
    phone = phone.replace(/\D/g, '').replace(/^0(?=\d{10}$)/, '');
    if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);
    if (phone.length === 10) phone = `${phone.slice(0, 5)} ${phone.slice(5)}`;
  }
  return { ...person, dial, ownDial, phone };
}

export function personErrors(person) {
  const errors = {};
  for (const key of PERSON_FIELDS) {
    if (!person[key].trim()) errors[key] = 'missing';
  }
  if (person.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(person.email.trim())) errors.email = 'invalid';
  const digits = person.phone.replace(/\D/g, '');
  if (person.phone.trim() && (
    /[^0-9\s().-]/.test(person.phone)
    || (person.dial === 'IN' ? !/^[6-9]\d{9}$/.test(digits) : digits.length < 6 || digits.length > 13)
  )) errors.phone = 'invalid';
  return errors;
}

export function personAnswers(person) {
  return {
    ...Object.fromEntries(PERSON_FIELDS.map((key) => [key, person[key].trim()])),
    phone: `+${DIAL[person.dial]} ${person.phone.trim()}`,
  };
}
