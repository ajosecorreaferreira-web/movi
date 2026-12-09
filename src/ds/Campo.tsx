import { useId, type InputHTMLAttributes } from 'react'
import { AlertCircle } from 'lucide-react'

/** C · Campo: alto 56, radio 6, etiqueta en mono siempre visible. Error con icono y texto. */
export function Campo({ etiqueta, error, ...resto }: InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; error?: string }) {
  const id = useId()
  return (
    <div className={`campo ${error ? 'error' : ''}`}>
      <label htmlFor={id} className="eti">
        {etiqueta}
      </label>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...resto} />
      {error && (
        <div id={`${id}-e`} className="campo-error" role="alert">
          <AlertCircle size={16} strokeWidth={1.5} aria-hidden />
          {error}
        </div>
      )}
    </div>
  )
}
