// src/app/services/auth.service.ts (CORREGIDO para Angular 16)
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

// AngularFire v7 imports (compatible con Angular 16)
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { GoogleAuthProvider } from 'firebase/auth';

export interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  private currentUserSubject = new BehaviorSubject<UserData | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(
    public afAuth: AngularFireAuth,
    private router: Router
  ) {
    // Escuchar cambios en el estado de autenticación
    this.afAuth.authState.subscribe((user) => {
      if (user) {
        this.setCurrentUser(user);
        
        // Si el usuario acaba de verificar su email, recargar para obtener el estado actualizado
        if (!user.emailVerified) {
          setTimeout(() => {
            user.reload().then(() => {
              if (user.emailVerified) {
                console.log('Email verificado exitosamente!');
                this.setCurrentUser(user);
              }
            });
          }, 1000);
        }
      } else {
        this.currentUserSubject.next(null);
      }
      this.loadingSubject.next(false);
    });
  }

  // Getters
  get currentUser(): UserData | null {
    return this.currentUserSubject.value;
  }

  get isLoggedIn(): boolean {
    return !!this.currentUser;
  }

  get isLoading(): boolean {
    return this.loadingSubject.value;
  }

  /**
   * Registro con email y contraseña
   */
  async registerWithEmail(email: string, password: string, displayName: string): Promise<void> {
    try {
      this.loadingSubject.next(true);
      
      console.log('Intentando registrar usuario:', email);
      const credential = await this.afAuth.createUserWithEmailAndPassword(email, password);
      
      if (credential.user) {
        console.log('Usuario creado, actualizando perfil...');
        
        // Actualizar perfil con nombre
        await credential.user.updateProfile({ displayName });
        console.log('Perfil actualizado');
        
        // Enviar email de verificación
        console.log('Enviando email de verificación...');
        await credential.user.sendEmailVerification();
        console.log('Email de verificación enviado a:', email);
        console.log('IMPORTANTE: Si no ves el email, revisa tu carpeta de spam/correo no deseado');
        
        // Recargar usuario para obtener datos actualizados
        await credential.user.reload();
        
        console.log('Usuario registrado exitosamente');
      }
      
    } catch (error: any) {
      console.error('Error en registro:', error);
      this.handleAuthError(error);
      throw error;
    } finally {
      this.loadingSubject.next(false);
    }
  }

  /**
   * Login con email y contraseña
   */
  async loginWithEmail(email: string, password: string): Promise<void> {
    try {
      this.loadingSubject.next(true);
      
      const credential = await this.afAuth.signInWithEmailAndPassword(email, password);
      console.log('Login exitoso', credential.user);
      
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.loadingSubject.next(false);
    }
  }

  /**
   * Login con Google
   */
  async loginWithGoogle(): Promise<void> {
    try {
      this.loadingSubject.next(true);
      
      const provider = new GoogleAuthProvider();
      provider.addScope('profile');
      provider.addScope('email');
      
      const result = await this.afAuth.signInWithPopup(provider);
      console.log('Login con Google exitoso', result.user);
      
    } catch (error: any) {
      // Si el usuario cierra la ventana, no es un error real
      if (error.code !== 'auth/popup-closed-by-user' && 
          error.code !== 'auth/cancelled-popup-request') {
        this.handleAuthError(error);
        throw error;
      }
    } finally {
      this.loadingSubject.next(false);
    }
  }

  /**
   * Cerrar sesión
   */
  async logout(): Promise<void> {
    try {
      this.loadingSubject.next(true);
      
      await this.afAuth.signOut();
      this.currentUserSubject.next(null);
      
      console.log('Sesión cerrada');
      // Redirigir después de un breve delay
      setTimeout(() => {
        this.router.navigate(['/']);
      }, 100);
      
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.loadingSubject.next(false);
    }
  }

  /**
   * Enviar email de verificación
   */
  async sendVerificationEmail(): Promise<void> {
    try {
      this.loadingSubject.next(true);
      
      const user = await this.afAuth.currentUser;
      console.log('Usuario actual:', user);
      
      if (user) {
        console.log('Enviando email de verificación a:', user.email);
        await user.sendEmailVerification();
        console.log('Email de verificación enviado exitosamente');
        alert('Email de verificación enviado a ' + user.email + '. Revisa tu bandeja de entrada y spam.');
      } else {
        console.error('No hay usuario logueado');
        alert('No hay usuario logueado para enviar verificación');
      }
    } catch (error: any) {
      console.error('Error enviando email de verificación:', error);
      alert('Error enviando email: ' + error.message);
    } finally {
      this.loadingSubject.next(false);
    }
  }

  /**
   * Enviar email para restablecer contraseña
   */
  async sendPasswordResetEmail(email: string): Promise<void> {
    try {
      this.loadingSubject.next(true);
      
      console.log('Enviando email de restablecimiento a:', email);
      await this.afAuth.sendPasswordResetEmail(email);
      console.log('Email de restablecimiento enviado exitosamente');
      
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.loadingSubject.next(false);
    }
  }

  // Métodos auxiliares

  private setCurrentUser(user: any): void {
    const userData: UserData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      emailVerified: user.emailVerified
    };
    
    this.currentUserSubject.next(userData);
  }

  private handleAuthError(error: any): void {
    let message = 'Ha ocurrido un error';
    
    switch (error.code) {
      case 'auth/user-not-found':
        message = 'No existe una cuenta con este email';
        break;
      case 'auth/wrong-password':
        message = 'Contraseña incorrecta';
        break;
      case 'auth/email-already-in-use':
        message = 'Ya existe una cuenta con este email';
        break;
      case 'auth/weak-password':
        message = 'La contraseña debe tener al menos 6 caracteres';
        break;
      case 'auth/invalid-email':
        message = 'Email inválido';
        break;
      case 'auth/popup-closed-by-user':
        message = 'Ventana de login cerrada por el usuario';
        break;
      case 'auth/cancelled-popup-request':
        message = 'Solo se puede abrir una ventana de login a la vez';
        break;
      case 'auth/argument-error':
        message = 'Error de configuración. Verifica la configuración de Firebase.';
        break;
      default:
        message = error.message || 'Error de autenticación';
    }
    
    console.error('Auth Error:', error);
    console.error('Error message:', message);
  }

  // Métodos de utilidad

  getUserInitials(): string {
    if (!this.currentUser?.displayName) return '??';
    
    return this.currentUser.displayName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getUserDisplayName(): string {
    return this.currentUser?.displayName || 
           this.currentUser?.email?.split('@')[0] || 
           'Usuario';
  }

  
}