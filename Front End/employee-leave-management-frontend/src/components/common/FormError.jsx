export default function FormError({ message }) {
  return message ? <span className="field-error">{message}</span> : null;
}
