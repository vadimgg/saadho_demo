import { memo } from 'react';
import { COUNTRIES, DIAL } from '../../lib/countries.js';
import { PERSON_FIELDS } from '../../lib/person.js';
import { FieldChevron, InkField } from './InkField.jsx';
import './person-fields.css';

const FIELD_ATTRIBUTES = {
  name: { autoComplete: 'name', autoCapitalize: 'words', enterKeyHint: 'next' },
  email: { type: 'email', inputMode: 'email', autoComplete: 'email', enterKeyHint: 'next' },
  phone: { type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', enterKeyHint: 'next' },
  city: { autoComplete: 'address-level2', autoCapitalize: 'words', enterKeyHint: 'done' },
};

const CountryOptions = memo(function CountryOptions({ withDial }) {
  return COUNTRIES.map(({ iso, name, dial }) => <option key={iso} value={iso}>{withDial ? `${name} +${dial}` : name}</option>);
});

export function PersonFields({ id, content, fields, values, errors, onChange, onPhoneBlur, first, hidden }) {
  return (
    <fieldset className="person-fields" hidden={hidden}>
      {PERSON_FIELDS.map((key) => {
        const fieldId = `${id}-${key}`;
        const { label, ...messages } = content[key];
        const error = messages[errors[key]];
        const control = {
          id: fieldId,
          ref: fields[key],
          name: key,
          value: values[key],
          onChange: (e) => onChange(key, e.target.value),
          'aria-describedby': `${fieldId}-error`,
          'aria-invalid': Boolean(error),
          'aria-required': true,
          'data-first': first && key === 'name' ? '' : undefined,
        };
        return (
          <InkField key={key} id={fieldId} label={label} messages={messages} error={error} half={key === 'city' || key === 'country'}>
            {key === 'phone' && (
              <span className="hp-dial">
                <span aria-hidden="true">+{DIAL[values.dial]}</span>
                <FieldChevron />
                <select
                  name="dial"
                  aria-label={content.dial}
                  value={values.dial}
                  onChange={(e) => onChange('dial', e.target.value)}
                >
                  <CountryOptions withDial />
                </select>
              </span>
            )}
            {key === 'country' ? (
              <>
                <select {...control} autoComplete="country">
                  <option value="" hidden />
                  <CountryOptions />
                </select>
                <FieldChevron />
              </>
            ) : (
              <input {...control} {...FIELD_ATTRIBUTES[key]} onBlur={key === 'phone' ? onPhoneBlur : undefined} />
            )}
          </InkField>
        );
      })}
    </fieldset>
  );
}
