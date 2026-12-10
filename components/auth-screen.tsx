"use client"

import { useMemo, useState } from "react"
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react"
import { z } from "zod"
import {
  changePasswordWithBackend,
  loginWithBackend,
  registerWithBackend,
  requestPasswordReset,
  resetPasswordWithBackend,
  type AuthUser,
} from "@/lib/backend-client"
import type { Role } from "@/lib/storage"
import { Dialog } from "./ui/primitives"

const loginSchema = z.object({ email: z.email(), password: z.string().min(6).max(128) })
const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  password: z.string().min(6).max(128),
})

function evaluatePassword(password: string, confirmPassword?: string) {
  const hasLength = password.length >= 8
  const hasLetterAndNumber = /[A-Za-z]/.test(password) && /\d/.test(password)
  const hasSymbolOrLong = /[^A-Za-z0-9]/.test(password) || password.length >= 12
  const matches = confirmPassword === undefined ? true : password.length > 0 && password === confirmPassword

  let score = 0
  if (password.length >= 6) score += 1
  if (hasLength) score += 1
  if (hasLetterAndNumber) score += 1
  if (hasSymbolOrLong && hasLength) score += 1

  const level: "weak" | "fair" | "strong" = score <= 1 ? "weak" : score <= 2 ? "fair" : "strong"
  return { hasLength, hasLetterAndNumber, matches, level, score }
}

export function PasswordInput({
  label,
  name,
  value,
  onChange,
  placeholder = "••••••••",
  autoComplete,
  required = true,
  minLength = 6,
  showLabel,
  hideLabel,
}: {
  label: string
  name: string
  value?: string
  onChange?: (next: string) => void
  placeholder?: string
  autoComplete?: string
  required?: boolean
  minLength?: number
  showLabel: string
  hideLabel: string
}) {
  const [visible, setVisible] = useState(false)
  return (
    <label>
      <span>{label}</span>
      <div className="password-field">
        <input
          name={name}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          maxLength={128}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          onClick={() => setVisible((prev) => !prev)}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
    </label>
  )
}

function PasswordStrengthMeter({
  password,
  confirmPassword,
  t,
}: {
  password: string
  confirmPassword: string
  t: Record<string, string>
}) {
  const stats = useMemo(() => evaluatePassword(password, confirmPassword), [password, confirmPassword])
  const strengthText =
    stats.level === "strong" ? t.strengthStrong : stats.level === "fair" ? t.strengthFair : t.strengthWeak

  return (
    <div className="password-strength" aria-live="polite">
      <div className="strength-header">
        <div className={`strength-bars level-${stats.level}`} aria-hidden="true">
          <span className={stats.score >= 1 ? "is-filled" : ""} />
          <span className={stats.score >= 2 ? "is-filled" : ""} />
          <span className={stats.score >= 3 ? "is-filled" : ""} />
        </div>
        <span className={`strength-label level-${stats.level}`}>{strengthText}</span>
      </div>
      <ul className="password-rules">
        <li className={stats.hasLength ? "is-met" : ""}>
          <Check size={13} aria-hidden="true" />
          <span>{t.ruleLength}</span>
        </li>
        <li className={stats.hasLetterAndNumber ? "is-met" : ""}>
          <Check size={13} aria-hidden="true" />
          <span>{t.ruleLetterNumber}</span>
        </li>
        <li className={stats.matches ? "is-met" : ""}>
          <Check size={13} aria-hidden="true" />
          <span>{t.ruleMatch}</span>
        </li>
      </ul>
    </div>
  )
}

export function AuthScreen({
  t,
  setView,
  onAuthenticated,
}: {
  t: Record<string, string>
  setView: (view: string) => void
  onAuthenticated: (user: AuthUser, customToast?: string) => void
}) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login")
  const [forgotStep, setForgotStep] = useState<"request" | "verify">("request")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [resetCode, setResetCode] = useState("")
  const [devPreviewCode, setDevPreviewCode] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState("")
  const [info, setInfo] = useState("")
  const [pending, setPending] = useState(false)

  const switchMode = (next: "login" | "register" | "forgot") => {
    setMode(next)
    setForgotStep("request")
    setPassword("")
    setConfirmPassword("")
    setResetCode("")
    setDevPreviewCode("")
    setError("")
    setInfo("")
  }

  const handleDemoQuickLogin = async (demoRole: Role) => {
    if (pending) return
    setPending(true)
    setError("")
    try {
      const res = await loginWithBackend({ demoRole, rememberMe })
      if (res.ok && res.user) {
        onAuthenticated(res.user)
        setView("home")
        return
      }
      onAuthenticated({
        id: `demo-${demoRole}`,
        name: demoRole === "administrator" ? "Youssef Alaoui" : demoRole === "contributor" ? "Amine El Fassi" : "Lina Benali",
        email: `${demoRole}@example.com`,
        role: demoRole,
      })
      setView("home")
    } finally {
      setPending(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending) return
    setError("")
    setInfo("")

    const trimmedEmail = email.trim()
    const trimmedName = name.trim()

    if (mode === "forgot") {
      if (forgotStep === "request") {
        if (!z.email().safeParse(trimmedEmail).success) {
          setError(t.invalid)
          return
        }
        setPending(true)
        try {
          const res = await requestPasswordReset(trimmedEmail)
          if (res.offline) {
            setError(t.invalid)
            return
          }
          setInfo(t.resetCodeSent)
          setDevPreviewCode(res.devResetCode || "")
          setForgotStep("verify")
        } finally {
          setPending(false)
        }
        return
      }

      if (!z.email().safeParse(trimmedEmail).success || resetCode.trim().length < 6 || password.length < 6) {
        setError(t.invalid)
        return
      }
      if (password !== confirmPassword) {
        setError(t.passwordsDoNotMatch)
        return
      }
      setPending(true)
      try {
        const res = await resetPasswordWithBackend({ email: trimmedEmail, code: resetCode.trim(), newPassword: password })
        if (res.ok && res.user) {
          onAuthenticated(res.user, t.passwordResetSuccess.replace("{name}", res.user.name))
          setView("home")
          return
        }
        setError(res.status === 400 ? t.resetCodeInvalid : t.invalid)
      } finally {
        setPending(false)
      }
      return
    }

    if (mode === "register") {
      if (!registerSchema.safeParse({ name: trimmedName, email: trimmedEmail, password }).success) {
        setError(t.invalid)
        return
      }
      if (password !== confirmPassword) {
        setError(t.passwordsDoNotMatch)
        return
      }
      if (!acceptedTerms) {
        setError(t.termsRequired)
        return
      }
      setPending(true)
      try {
        const result = await registerWithBackend({ name: trimmedName, email: trimmedEmail, password, rememberMe })
        if (result.ok && result.user) {
          onAuthenticated(result.user)
          setView("home")
          return
        }
        if (result.offline) {
          onAuthenticated({ id: `offline-${Date.now()}`, name: trimmedName, email: trimmedEmail, role: "contributor" })
          setView("home")
          return
        }
        setError(result.status === 409 ? t.emailTaken : t.invalid)
      } finally {
        setPending(false)
      }
      return
    }

    if (!loginSchema.safeParse({ email: trimmedEmail, password }).success) {
      setError(t.invalid)
      return
    }
    setPending(true)
    try {
      const result = await loginWithBackend({ email: trimmedEmail, password, rememberMe })
      if (result.ok && result.user) {
        onAuthenticated(result.user)
        setView("home")
        return
      }
      if (result.offline) {
        onAuthenticated({
          id: `offline-${Date.now()}`,
          name: trimmedEmail.split("@")[0] || "Traveler",
          email: trimmedEmail,
          role: "contributor",
        })
        setView("home")
        return
      }
      setError(result.status === 401 ? t.invalidCredentials : t.invalid)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit} noValidate={false}>
        <span className="brand-mark large-mark" aria-hidden="true">م</span>
        <p className="eyebrow">MAROC GUIDE</p>
        <h1>{mode === "forgot" ? t.forgotTitle : t.loginTitle}</h1>
        <p className="muted">
          {mode === "forgot" ? t.forgotSub : mode === "register" ? t.registerSub : t.loginSub}
        </p>

        {mode !== "forgot" && (
          <div className="segmented auth-tabs" role="tablist" aria-label={t.loginTitle}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "is-active" : ""}
              onClick={() => switchMode("login")}
            >
              {t.login}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={mode === "register" ? "is-active" : ""}
              onClick={() => switchMode("register")}
            >
              {t.register}
            </button>
          </div>
        )}

        {mode === "register" && (
          <label>
            <span>{t.fullName}</span>
            <input
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              placeholder="Amine El Fassi"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        )}

        <label>
          <span>{t.email}</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="amine@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (error) setError("") }}
            readOnly={mode === "forgot" && forgotStep === "verify"}
          />
        </label>

        {mode === "forgot" && forgotStep === "verify" && (
          <>
            {info && (
              <div className="success-message" role="status">
                <p>{info}</p>
                {devPreviewCode && (
                  <button
                    type="button"
                    className="dev-code-chip"
                    onClick={() => setResetCode(devPreviewCode)}
                  >
                    <KeyRound size={14} aria-hidden="true" />
                    <span>{t.resetCodePreview}: <strong>{devPreviewCode}</strong></span>
                  </button>
                )}
              </div>
            )}
            <label>
              <span>{t.resetCode}</span>
              <input
                name="resetCode"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                minLength={6}
                maxLength={12}
                placeholder="123456"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
              />
            </label>
            <PasswordInput
              label={t.newPassword}
              name="newPassword"
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
              showLabel={t.showPassword}
              hideLabel={t.hidePassword}
            />
            <PasswordStrengthMeter password={password} confirmPassword={confirmPassword} t={t} />
            <PasswordInput
              label={t.confirmPassword}
              name="confirmPassword"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              showLabel={t.showPassword}
              hideLabel={t.hidePassword}
            />
          </>
        )}

        {mode !== "forgot" && (
          <>
            <PasswordInput
              label={t.password}
              name="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              value={password}
              onChange={setPassword}
              showLabel={t.showPassword}
              hideLabel={t.hidePassword}
            />

            {mode === "register" && (
              <>
                <PasswordStrengthMeter password={password} confirmPassword={confirmPassword} t={t} />
                <PasswordInput
                  label={t.confirmPassword}
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  showLabel={t.showPassword}
                  hideLabel={t.hidePassword}
                />
                <label className="check-field auth-check">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                  />
                  <span>{t.acceptTerms}</span>
                </label>
              </>
            )}

            <div className="auth-row">
              <label className="check-field auth-check">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>{t.rememberMe}</span>
              </label>
              {mode === "login" && (
                <button type="button" className="text-link auth-inline-link" onClick={() => switchMode("forgot")}>
                  {t.forgotPassword}
                </button>
              )}
            </div>
          </>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}

        <button className="primary-button" type="submit" disabled={pending}>
          {pending
            ? t.signingIn
            : mode === "forgot"
              ? forgotStep === "request"
                ? t.sendResetCode
                : t.resetPasswordAction
              : mode === "register"
                ? t.register
                : t.login}
        </button>

        {mode === "forgot" ? (
          <button type="button" className="text-link center-link" onClick={() => switchMode("login")}>
            <ArrowLeft size={14} aria-hidden="true" className="flip-rtl" />
            <span>{t.backToLogin}</span>
          </button>
        ) : (
          <div className="auth-demo-box">
            <p className="popover-label">{t.quickDemoTitle}</p>
            <div className="auth-demo-chips">
              {(["visitor", "contributor", "administrator"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  className="demo-role-pill"
                  disabled={pending}
                  onClick={() => handleDemoQuickLogin(r)}
                >
                  {t[r]}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="demo-note">{t.demoLoginNote}</p>
      </form>
    </div>
  )
}

export function ChangePasswordDialog({
  open,
  onOpenChange,
  t,
  closeLabel,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  t: Record<string, string>
  closeLabel: string
  onSuccess: (message: string) => void
}) {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  const resetForm = () => {
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    setError("")
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm()
    onOpenChange(next)
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending) return
    setError("")
    if (currentPassword.length < 6 || newPassword.length < 6) {
      setError(t.invalid)
      return
    }
    if (newPassword !== confirmPassword) {
      setError(t.passwordsDoNotMatch)
      return
    }
    setPending(true)
    try {
      const res = await changePasswordWithBackend({ currentPassword, newPassword })
      if (res.ok) {
        resetForm()
        onOpenChange(false)
        onSuccess(t.passwordChanged)
        return
      }
      setError(res.status === 401 ? t.currentPasswordWrong : t.invalid)
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} title={t.changePassword} closeLabel={closeLabel} onOpenChange={handleOpenChange}>
      <form className="proposal-form" onSubmit={submit}>
        <PasswordInput
          label={t.currentPassword}
          name="currentPassword"
          autoComplete="current-password"
          value={currentPassword}
          onChange={setCurrentPassword}
          showLabel={t.showPassword}
          hideLabel={t.hidePassword}
        />
        <PasswordInput
          label={t.newPassword}
          name="newPassword"
          autoComplete="new-password"
          value={newPassword}
          onChange={setNewPassword}
          showLabel={t.showPassword}
          hideLabel={t.hidePassword}
        />
        <PasswordStrengthMeter password={newPassword} confirmPassword={confirmPassword} t={t} />
        <PasswordInput
          label={t.confirmPassword}
          name="confirmNewPassword"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          showLabel={t.showPassword}
          hideLabel={t.hidePassword}
        />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={pending}>
          <ShieldCheck size={16} aria-hidden="true" />
          <span>{pending ? t.signingIn : t.resetPasswordAction}</span>
        </button>
      </form>
    </Dialog>
  )
}
