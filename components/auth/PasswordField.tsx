'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { fieldClass, labelClass } from '@/components/ui/kit'

type PasswordFieldProps = { label?: string; hint?: string; error?: string; inputRef?: React.Ref<HTMLInputElement> } & React.ComponentPropsWithoutRef<'input'>

/** `name` defaults to "password"; pass name={undefined} for a value that must stay out of the form data */
export function PasswordField({ label = 'Password', hint, error, id = 'password', className, inputRef, ...props }: PasswordFieldProps) {
  const [show, setShow] = useState(false)
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <input
          name="password"
          required
          {...props}
          ref={inputRef}
          id={id}
          type={show ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${fieldClass} pr-12 ${error ? 'border-destructive' : ''}`}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-ink"
        >
          {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">{error}</p>}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">{hint}</p>}
    </div>
  )
}
