'use client'

import { useEffect, useRef, useState } from 'react'
import { PasswordField } from '@/components/auth/PasswordField'

const MISMATCH = 'Passwords don’t match'

/**
 * A new password typed twice. The form can't submit until both match, and only the first is part
 * of the form data (as "password"): the confirm input has no name, so it is never saved or sent.
 */
export function NewPasswordFields({ label, confirmLabel, className }: { label: string; confirmLabel: string; className?: string }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [checked, setChecked] = useState(false)
  const confirmRef = useRef<HTMLInputElement>(null)
  const mismatch = confirm !== '' && password !== confirm

  useEffect(() => {
    confirmRef.current?.setCustomValidity(mismatch ? MISMATCH : '')
  }, [mismatch])

  return (
    <>
      <PasswordField
        label={label}
        className={className}
        autoComplete="new-password"
        minLength={8}
        hint="At least 8 characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <PasswordField
        inputRef={confirmRef}
        id="confirm-password"
        name={undefined}
        label={confirmLabel}
        className={className}
        autoComplete="new-password"
        error={checked && mismatch ? MISMATCH : undefined}
        value={confirm}
        onChange={(e) => {
          setConfirm(e.target.value)
          if (!e.target.value) setChecked(false)
        }}
        onBlur={() => setChecked(confirm !== '')}
        onInvalid={(e) => {
          if (!mismatch) return // empty: the browser's own "fill in this field"
          e.preventDefault() // our message is under the field, so skip the browser's bubble
          setChecked(true)
          const input = e.currentTarget
          if (input.form?.querySelector('input:invalid, select:invalid') === input) input.focus()
        }}
      />
    </>
  )
}
