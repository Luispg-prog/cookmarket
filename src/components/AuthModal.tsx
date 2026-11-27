import React, { useState } from 'react';
import { X, LogIn, LogOut, CheckCircle, ShieldCheck, Sparkles, ChefHat, HeartHandshake, Mail, LockKeyhole, Pencil, Save, LoaderCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, signInWithGoogle, signInWithEmail, registerWithEmail, updateDisplayName, signOutUser, loading, signInLoading, error, clearError } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    const signedIn = await signInWithGoogle();
    if (signedIn) {
      onClose();
    }
  };

  const handleEmailAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const authenticated = authMode === 'register'
      ? await registerWithEmail(email, password)
      : await signInWithEmail(email, password);
    if (authenticated) {
      setPassword('');
      onClose();
    }
  };

  const handleAuthModeChange = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    clearError();
  };

  const handleSignOut = async () => {
    const signedOut = await signOutUser();
    if (signedOut) onClose();
  };

  const handleUpdateDisplayName = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsUpdatingName(true);
    try {
      const updated = await updateDisplayName(displayNameInput);
      if (updated) setIsEditingName(false);
    } finally {
      setIsUpdatingName(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-inner">
              <ChefHat className="w-6 h-6 text-emerald-200" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-emerald-200">
                GastroPlan Cuenta
              </span>
              <h2 className="text-xl font-black tracking-tight text-white">
                {user ? 'Tu Perfil de Usuario' : 'Acceso a GastroPlan'}
              </h2>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
              <span>{error}</span>
              <button onClick={clearError} className="font-bold underline ml-2">Cerrar</button>
            </div>
          )}

          {user ? (
            /* Logged in state */
            <div className="space-y-5">
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Usuario'}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-emerald-500 shadow-sm"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white font-black text-xl flex items-center justify-center shadow-sm">
                    {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  {isEditingName ? (
                    <form onSubmit={handleUpdateDisplayName} className="space-y-2">
                      <input
                        type="text"
                        required
                        maxLength={60}
                        autoFocus
                        value={displayNameInput}
                        onChange={event => setDisplayNameInput(event.target.value)}
                        aria-label="Nombre de usuario"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-900 focus:border-[#123a59] focus:outline-none focus:ring-2 focus:ring-[#123a59]/20"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={isUpdatingName || !displayNameInput.trim()}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#123a59] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#0d2a42] disabled:opacity-50"
                        >
                          {isUpdatingName ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                          Guardar
                        </button>
                        <button
                          type="button"
                          disabled={isUpdatingName}
                          onClick={() => setIsEditingName(false)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-50"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3 className="min-w-0 truncate font-bold text-base text-slate-900">
                        {user.displayName || 'Cocinero'}
                      </h3>
                      <button
                        type="button"
                        title="Editar nombre"
                        aria-label="Editar nombre de usuario"
                        onClick={() => {
                          setDisplayNameInput(user.displayName || user.email?.split('@')[0] || '');
                          setIsEditingName(true);
                        }}
                        className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-[#123a59]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full mt-1.5">
                    <CheckCircle className="w-3 h-3 text-emerald-600" />
                    <span>Sesión iniciada</span>
                  </div>
                </div>
              </div>

              {/* Status perks */}
              <div className="space-y-2 text-xs text-slate-600 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Beneficios activos en tu cuenta:
                </p>
                <ul className="space-y-1.5 pl-5 list-disc text-slate-600">
                  <li>Tu <strong>Despensa</strong> personal guardada en la nube en tiempo real.</li>
                  <li>Tu <strong>Plan de Comidas del Mes</strong> individual e intransferible.</li>
                  <li>Tu <strong>Lista de la Compra</strong> sincronizada con tus recetas.</li>
                  <li>Puedes <strong>subir nuevas recetas</strong> al recetario compartido.</li>
                </ul>
              </div>

              <button
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold text-sm transition-all active:scale-98"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          ) : (
            /* Logged out state */
            <div className="space-y-5">
              <div className="text-center space-y-2">
                <p className="text-sm text-slate-600 leading-relaxed">
                  {authMode === 'register' ? 'Crea tu cuenta para guardar tu ' : 'Inicia sesión para tener tu '}
                  <strong>espacio personal privado</strong>: despensa, menú mensual y lista de compras.
                </p>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-[11px] font-semibold text-amber-800">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>El recetario es público y visible para todos los usuarios</span>
                </div>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-3">
                <label className="block">
                  <span className="text-xs font-bold text-slate-700">Correo electrónico</span>
                  <span className="relative block mt-1">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={event => setEmail(event.target.value)}
                      placeholder="tu@correo.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-[#123a59]/20 focus:border-[#123a59] focus:outline-none"
                    />
                  </span>
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-slate-700">Contraseña</span>
                  <span className="relative block mt-1">
                    <LockKeyhole className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                      minLength={6}
                      required
                      value={password}
                      onChange={event => setPassword(event.target.value)}
                      placeholder={authMode === 'register' ? 'Mínimo 6 caracteres' : 'Tu contraseña'}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-[#123a59]/20 focus:border-[#123a59] focus:outline-none"
                    />
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={loading || signInLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#123a59] hover:bg-[#0d2a42] text-white font-bold text-sm shadow-sm transition-all active:scale-98 disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>
                    {signInLoading
                      ? 'Procesando...'
                      : authMode === 'register'
                        ? 'Crear cuenta'
                        : 'Ingresar con correo'}
                  </span>
                </button>
                <p className="text-center text-xs text-slate-500">
                  {authMode === 'register' ? '¿Ya tienes una cuenta?' : '¿Aún no tienes cuenta?'}{' '}
                  <button
                    type="button"
                    onClick={() => handleAuthModeChange(authMode === 'register' ? 'login' : 'register')}
                    className="font-bold text-[#123a59] hover:underline"
                  >
                    {authMode === 'register' ? 'Inicia sesión' : 'Regístrate'}
                  </button>
                </p>
              </form>

              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                <span>o continúa con</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Google Sign In Button */}
              <button
                onClick={handleGoogleSignIn}
                disabled={loading || signInLoading}
                className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 font-bold text-sm shadow-sm hover:shadow transition-all active:scale-98 disabled:opacity-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>
                  {loading || signInLoading
                    ? 'Conectando...'
                    : authMode === 'register'
                      ? 'Registrarme con Google'
                      : 'Continuar con Google'}
                </span>
              </button>
              {authMode === 'register' && (
                <p className="text-center text-[11px] text-slate-500">
                  Google creará tu cuenta automáticamente si es tu primer ingreso.
                </p>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
                <HeartHandshake className="w-4 h-4 text-emerald-600" />
                <span>Acceso seguro mediante Firebase Auth</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
