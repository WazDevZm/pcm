'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { fieldClass, labelClass } from '@/components/ui/kit'

export function PasswordField({ label = 'Password', hint, ...props }: { label?: string; hint?: string } & React.ComponentProps<'input'>) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <label htmlFor="password" className={labelClass}>{label}</label>
      <div className="relative">
        <input {...props} id="password" name="password" type={show ? 'text' : 'password'} required aria-describedby={hint ? 'password-hint' : undefined} className={`${fieldClass} pr-12`} />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-ink"
        >
          {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      {hint && <p id="password-hint" className="mt-1.5 text-sm text-muted-foreground">{hint}</p>}
    </div>
  )
}
