const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  required = false,
  options,
  placeholder,
  disabled,
  error,
  min,
  max,
}) => (
  <div className="flex flex-col gap-1">
    {label && (
      <label htmlFor={name} className="form-label">
        {label} {required && <span style={{ color: '#F43F5E' }}>*</span>}
      </label>
    )}
    {options ? (
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`input-field ${error ? 'border-red-400' : ''}`}
      >
        <option value="">— Sélectionner —</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    ) : (
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        min={min}
        max={max}
        className={`input-field ${error ? 'border-red-400' : ''}`}
      />
    )}
    {error && <p style={{ fontSize: '0.75rem', color: '#F43F5E' }}>{error}</p>}
  </div>
);

export default FormInput;
