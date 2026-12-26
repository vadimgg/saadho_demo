import { createRef, useMemo, useState } from 'react';
import { PERSON_FIELDS, personAnswers, personErrors, tidyPhone, withPersonField } from '#lib/person.js';
import { usePersonDraft } from './usePersonDraft.js';

/** The person's details in one panel. What is written is shared by every form on the page; each
    panel only shows what is missing once its own button has been pressed. */
export function usePersonFields() {
  const [values, setValues] = usePersonDraft();
  const fields = useMemo(() => Object.fromEntries(PERSON_FIELDS.map((key) => [key, createRef()])), []);
  const [attempted, setAttempted] = useState(false);
  const errors = attempted ? personErrors(tidyPhone(values)) : {};

  function validate() {
    const person = tidyPhone(values);
    setValues(() => person);
    setAttempted(true);
    const invalid = personErrors(person);
    const first = PERSON_FIELDS.find((key) => invalid[key]);
    if (first) {
      fields[first].current.focus();
      return null;
    }
    return personAnswers(person);
  }

  return {
    fields, values, errors, validate,
    resetErrors: () => setAttempted(false),
    onChange: (key, value) => setValues((person) => withPersonField(person, key, value)),
    onPhoneBlur: () => setValues(tidyPhone),
  };
}
