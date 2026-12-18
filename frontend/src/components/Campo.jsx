import { useId } from 'react';

export default function Campo({ label, error, as: Control = 'input', ...props }) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      <Control id={id} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} {...props} />
      {error && (
        <span id={errorId} className="error">
          {error}
        </span>
      )}
    </div>
  );
}
