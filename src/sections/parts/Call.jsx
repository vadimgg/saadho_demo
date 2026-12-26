import { FormButton } from '#forms/FormButton.jsx';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';

/** The button of a section's call (sections/call.js): { label, href }, a link, or { label, form },
    a button that opens a form. */
export function Call({ cta }) {
  if (cta.form) return <FormButton form={cta.form} label={cta.label} />;
  return (
    <Button href={cta.href} iconAfter={<ArrowIcon />}>
      {cta.label}
    </Button>
  );
}
