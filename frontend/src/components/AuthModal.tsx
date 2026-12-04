import React, { useState } from 'react';
import imagenEmpresa from '../assets/imagen2.jpeg';
import { login, requestReset, resetPassword } from '../services/auth';
import type { SessionUser } from '../types/user';

interface AuthModalProps {
  onClose?: () => void;
  onLogin: (user: SessionUser) => void;
  message?: string;
  required?: boolean;
}

type View = 'login' | 'reset';

// La contraseña es numérica: se filtra cualquier carácter que no sea dígito.
const soloDigitos = (value: string): string => value.replace(/\D/g, '').slice(0, 6);

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onLogin,
  message,
  required = false,
}) => {
  const [view, setView] = useState<View>('login');
  const [submitting, setSubmitting] = useState(false);

  // Login
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginNotice, setLoginNotice] = useState('');

  // Recuperación (simulada por ahora)
  const [resetStep, setResetStep] = useState<'request' | 'verify'>('request');
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [resetError, setResetError] = useState('');

  const goToLogin = () => {
    setView('login');
    setLoginError('');
  };

  const goToReset = () => {
    setView('reset');
    setResetStep('request');
    setResetEmail('');
    setResetCode('');
    setNewPassword('');
    setResetConfirm('');
    setResetNotice('');
    setResetError('');
  };

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError('');
    setLoginNotice('');
    setSubmitting(true);

    const result = await login(identifier, loginPassword);
    setSubmitting(false);

    if (!result.ok) {
      setLoginError(result.error);
      return;
    }

    onLogin(result.user);
  };

  const handleResetRequest = (event: React.FormEvent) => {
    event.preventDefault();
    setResetError('');
    setResetNotice(requestReset(resetEmail));
    setResetStep('verify');
  };

  const handleResetSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setResetError('');

    if (newPassword !== resetConfirm) {
      setResetError('Las contraseñas no coinciden.');
      return;
    }

    const result = resetPassword(resetEmail, resetCode, newPassword);
    if (!result.ok) {
      setResetError(result.error);
      return;
    }

    setIdentifier(resetEmail);
    setLoginPassword('');
    setLoginError('');
    setLoginNotice('Contraseña actualizada. Ya puedes iniciar sesión.');
    setView('login');
  };

  return (
    <div className="auth-container">
      <div className="auth-layout anim-scale-in">
        <section className="auth-company-panel" aria-label="Sobre la empresa">
          <img className="auth-company-photo" src={imagenEmpresa} alt="Profesional con indumentaria de trabajo" />
          <div className="auth-company-shade" />
          <div className="auth-company-content">
            <div className="auth-company-brand">
              <span className="auth-company-symbol" aria-hidden="true">CE</span>
              <span>Mandiles Cárnicos Elda</span>
            </div>
            <div className="auth-company-copy">
              <span className="auth-company-eyebrow">PROTECCIÓN PARA QUIENES TRABAJAN</span>
              <h1>Equipamos el trabajo de todos los días.</h1>
              <p>
                Somos una empresa dedicada a la indumentaria profesional para carnicerías y la industria cárnica.
                Ofrecemos mandiles, guardapolvos y accesorios pensados para acompañar cada jornada.
              </p>
              <div className="auth-company-divider" />
              <span className="auth-company-caption">CALIDAD · HIGIENE · CONFIANZA</span>
            </div>
          </div>
        </section>

      <div className="auth-card anim-fade-in" style={{ position: 'relative' }}>
        {!required && onClose && (
          <button onClick={onClose} className="auth-close-btn" title="Cerrar" aria-label="Cerrar">
            ✕
          </button>
        )}

        <div key={view} className="anim-fade-in">
          {/* VISTA 1: INICIAR SESIÓN */}
          {view === 'login' && (
            <>
              <span className="auth-form-eyebrow">ACCESO AL SISTEMA</span>
              <h2 className="auth-title">Bienvenido/a</h2>
              <p className="auth-subtitle">Ingresa con tus credenciales de la empresa</p>

              {message && <p className="auth-hint">{message}</p>}
              {loginNotice && <p className="auth-success">{loginNotice}</p>}

              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label htmlFor="login-identifier">Usuario o correo electrónico</label>
                  <input
                    id="login-identifier"
                    type="text"
                    placeholder="Usuario o correo electrónico"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="login-password">Contraseña</label>
                  <input
                    id="login-password"
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    minLength={6}
                    maxLength={6}
                    placeholder="••••••"
                    value={loginPassword}
                    onChange={(event) => setLoginPassword(soloDigitos(event.target.value))}
                    autoComplete="current-password"
                    required
                  />
                  <span className="auth-hint">Solo números, 6 dígitos.</span>
                </div>

                {loginError && <p className="auth-error" role="alert">{loginError}</p>}

                <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
                  <button type="button" className="auth-link" onClick={goToReset}>
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                <button type="submit" className="auth-submit-btn" disabled={submitting}>
                  {submitting ? 'Ingresando…' : 'Ingresar'}
                </button>
              </form>

            </>
          )}
          {view === 'reset' && (
            <>
              <h2 className="auth-title">Recuperar Contraseña</h2>

              {resetStep === 'request' ? (
                <>
                  <p className="auth-subtitle">Escribe tu correo para enviar el código</p>

                  <form onSubmit={handleResetRequest}>
                    <div className="form-group">
                      <label htmlFor="reset-email">Correo electrónico</label>
                      <input
                        id="reset-email"
                        type="email"
                        placeholder="usuario@carniceria.com"
                        value={resetEmail}
                        onChange={(event) => setResetEmail(event.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>

                    {resetError && <p className="auth-error" role="alert">{resetError}</p>}

                    <button type="submit" className="auth-submit-btn">
                      Enviar Código
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <p className="auth-subtitle">Ingresa el código y tu nueva contraseña</p>
                  <p className="auth-success">{resetNotice}</p>

                  <form onSubmit={handleResetSubmit}>
                    <div className="form-group">
                      <label htmlFor="reset-code">Código de 6 dígitos</label>
                      <input
                        id="reset-code"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        minLength={6}
                        maxLength={6}
                        placeholder="123456"
                        value={resetCode}
                        onChange={(event) => setResetCode(soloDigitos(event.target.value))}
                        autoComplete="one-time-code"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="reset-new-password">Nueva contraseña</label>
                      <input
                        id="reset-new-password"
                        type="password"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        minLength={6}
                        maxLength={6}
                        placeholder="••••••"
                        value={newPassword}
                        onChange={(event) => setNewPassword(soloDigitos(event.target.value))}
                        autoComplete="new-password"
                        required
                      />
                      <span className="auth-hint">Solo números, 6 dígitos.</span>
                    </div>

                    <div className="form-group">
                      <label htmlFor="reset-confirm">Confirmar nueva contraseña</label>
                      <input
                        id="reset-confirm"
                        type="password"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        minLength={6}
                        maxLength={6}
                        placeholder="••••••"
                        value={resetConfirm}
                        onChange={(event) => setResetConfirm(soloDigitos(event.target.value))}
                        autoComplete="new-password"
                        required
                      />
                    </div>

                    {resetError && <p className="auth-error" role="alert">{resetError}</p>}

                    <button type="submit" className="auth-submit-btn">
                      Cambiar Contraseña
                    </button>
                  </form>
                </>
              )}

              <p className="auth-footer-text">
                <button type="button" className="auth-link" onClick={goToLogin}>
                  ← Volver a iniciar sesión
                </button>
              </p>
            </>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};
