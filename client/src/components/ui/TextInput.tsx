type Props = {
  label: string
  type?: 'text' | 'email' | 'password'
  value: string
  onChange: (v: string) => void
  autoComplete?: string
  placeholder?: string
  error?: string
  disabled?: boolean
  name?: string
}

export default function TextInput({
  label,
  type = 'text',
  value,
  onChange,
  autoComplete,
  placeholder,
  error,
  disabled,
  name,
}: Props) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="text-slate-300">{label}</span>
      <input
        className={`tl-input ${error ? 'border-rose-300/50 focus:border-rose-300/60 focus:ring-rose-400/25' : ''}`}
        type={type}
        value={value}
        name={name}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        disabled={disabled}
      />
      {error ? <span className="text-xs text-rose-300">{error}</span> : null}
    </label>
  )
}
