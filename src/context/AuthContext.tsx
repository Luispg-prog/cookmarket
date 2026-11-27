import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  getRedirectResult,
  onAuthStateChanged, 
  createUserWithEmailAndPassword,
  signInWithPopup, 
  signInWithRedirect,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../firebase/config';

const getAuthErrorCode = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string') {
    return error.code;
  }
  return '';
};

const getAuthErrorMessage = (error: unknown): string => {
  const messages: Record<string, string> = {
    'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de completar el ingreso.',
    'auth/cancelled-popup-request': 'Ya hay una solicitud de ingreso abierta. Inténtalo nuevamente.',
    'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo otra vez.',
    'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase Authentication.',
    'auth/operation-not-allowed': 'Este método de ingreso no está habilitado en Firebase Authentication.',
    'auth/network-request-failed': 'No se pudo conectar con Firebase. Comprueba tu conexión e inténtalo otra vez.',
    'auth/account-exists-with-different-credential': 'Ya existe una cuenta con este correo usando otro método de ingreso.',
    'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Prueba iniciar sesión.',
    'auth/invalid-email': 'Ingresa una dirección de correo válida.',
    'auth/invalid-api-key': 'La clave de Firebase no es válida. Revisa la configuración del proyecto.',
    'auth/app-not-authorized': 'Esta aplicación no está autorizada para usar Firebase Authentication.',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
    'auth/user-disabled': 'Esta cuenta está deshabilitada. Contacta al administrador.',
  };
  const code = getAuthErrorCode(error);
  return messages[code] || `No se pudo completar la autenticación${code ? ` (${code})` : ''}. Inténtalo nuevamente.`;
};

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInLoading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  registerWithEmail: (email: string, password: string) => Promise<boolean>;
  updateDisplayName: (displayName: string) => Promise<boolean>;
  signOutUser: () => Promise<boolean>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [signInLoading, setSignInLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [, setProfileRevision] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        setUser(currentUser);
        setLoading(false);

        if (currentUser) {
          const userDocRef = doc(db, 'users', currentUser.uid);
          try {
            await setDoc(
              userDocRef,
              {
                uid: currentUser.uid,
                email: currentUser.email,
                displayName: currentUser.displayName,
                photoURL: currentUser.photoURL,
                lastLoginAt: new Date().toISOString()
              },
              { merge: true }
            );
          } catch (err) {
            console.error('Error sincronizando perfil de usuario:', err);
          }
        }
      },
      (err) => {
        console.error('Error comprobando la sesión de Firebase:', err);
        setUser(null);
        setLoading(false);
        setError(getAuthErrorMessage(err));
      }
    );

    let active = true;
    getRedirectResult(auth).catch((err: unknown) => {
      if (active) {
        console.error('Error al completar el ingreso con Google:', err);
        setError(getAuthErrorMessage(err));
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = async (): Promise<boolean> => {
    try {
      setError(null);
      setSignInLoading(true);
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err: unknown) {
      const code = getAuthErrorCode(err);
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return true;
        } catch (redirectError: unknown) {
          console.error('Error al redirigir al ingreso con Google:', redirectError);
          setError(getAuthErrorMessage(redirectError));
          return false;
        }
      }
      console.error('Error al iniciar sesión con Google:', err);
      setError(getAuthErrorMessage(err));
      return false;
    } finally {
      setSignInLoading(false);
    }
  };

  const signInWithEmail = async (email: string, password: string): Promise<boolean> => {
    try {
      setError(null);
      setSignInLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return true;
    } catch (err: unknown) {
      console.error('Error al iniciar sesión con correo:', err);
      setError(getAuthErrorMessage(err));
      return false;
    } finally {
      setSignInLoading(false);
    }
  };

  const registerWithEmail = async (email: string, password: string): Promise<boolean> => {
    try {
      setError(null);
      setSignInLoading(true);
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      return true;
    } catch (err: unknown) {
      console.error('Error al registrar cuenta con correo:', err);
      setError(getAuthErrorMessage(err));
      return false;
    } finally {
      setSignInLoading(false);
    }
  };

  const updateDisplayName = async (displayName: string): Promise<boolean> => {
    const normalizedName = displayName.trim();
    const currentUser = auth.currentUser;

    if (!normalizedName) {
      setError('El nombre no puede estar vacío.');
      return false;
    }
    if (!currentUser) {
      setError('Debes iniciar sesión para editar tu nombre.');
      return false;
    }

    try {
      setError(null);
      await updateProfile(currentUser, { displayName: normalizedName });
      setProfileRevision(revision => revision + 1);
    } catch (err: unknown) {
      console.error('Error actualizando el nombre de usuario:', err);
      const code = getAuthErrorCode(err);
      setError(code === 'auth/network-request-failed'
        ? getAuthErrorMessage(err)
        : `No se pudo actualizar el nombre de usuario${code ? ` (${code})` : ''}. Inténtalo nuevamente.`);
      return false;
    }

    try {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        { displayName: normalizedName },
        { merge: true }
      );
      return true;
    } catch (err: unknown) {
      console.error('Error sincronizando el nombre de usuario:', err);
      setError('El nombre se actualizó en tu cuenta, pero no se pudo sincronizar el perfil. Inténtalo nuevamente.');
      return false;
    }
  };

  const signOutUser = async (): Promise<boolean> => {
    try {
      setError(null);
      await signOut(auth);
      return true;
    } catch (err: unknown) {
      console.error('Error al cerrar sesión:', err);
      setError(err instanceof Error ? err.message : 'Error al cerrar sesión');
      return false;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInLoading,
        error,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        updateDisplayName,
        signOutUser,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
