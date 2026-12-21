
import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = forwardRef(function Input(
  {
    label,
    name,
    type = 'text',
    placeholder,
    error,
    hint,
    required = false,
    className = '',
    labelClassName = '',
    inputClassName = '',
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword
    ? showPassword
      ? 'text'
      : 'password'
    : type;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={name}
          className={`mb-2 block text-xs font-medium text-neutral-700 ${labelClassName}`}
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
          />
        )}

        <input
          ref={ref}
          id={name}
          name={name}
          type={inputType}
          placeholder={placeholder}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${name}-error` : hint ? `${name}-hint` : undefined
          }
          className={`w-full border bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 ${
            error ? 'border-red-500' : 'border-neutral-200'
          } ${LeftIcon ? 'pl-11' : ''} ${
            isPassword || RightIcon ? 'pr-11' : ''
          } ${inputClassName}`}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((previous) => !previous)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-800"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        ) : (
          RightIcon && (
            <RightIcon
              size={17}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400"
            />
          )
        )}
      </div>

      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}

      {!error && hint && (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-neutral-500">
          {hint}
        </p>
      )}
    </div>
  );
});

export default Input;
