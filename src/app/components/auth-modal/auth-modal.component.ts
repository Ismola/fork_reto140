// src/app/components/auth-modal/auth-modal.component.ts
import { Component, Input, Output, EventEmitter, OnInit, OnChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { AuthService } from '../../services/auth.service';

export type AuthModalMode = 'login' | 'register' | 'forgot-password';

@Component({
  selector: 'app-auth-modal',
  templateUrl: './auth-modal.component.html',
  styleUrls: ['./auth-modal.component.css'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease', style({ opacity: 1 }))
      ])
    ]),
    trigger('slideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translate(-50%, -60%) scale(0.9)' }),
        animate('400ms cubic-bezier(0.34, 1.56, 0.64, 1)', 
                style({ opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }))
      ])
    ])
  ]
})
export class AuthModalComponent implements OnInit, OnChanges {
  
  @Input() isOpen = false;
  @Input() mode: AuthModalMode = 'login';
  @Output() close = new EventEmitter<void>();
  @Output() modeChange = new EventEmitter<AuthModalMode>();

  authForm: FormGroup;
  showPassword = false;
  showConfirmPassword = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    public authService: AuthService
  ) {
    this.authForm = this.createForm();
  }

  ngOnInit() {
    // Recrear formulario cuando cambia el modo
    this.createFormForCurrentMode();
  }

  // Método para recrear el formulario según el modo actual
  private createFormForCurrentMode(): void {
    this.authForm = this.createForm();
    this.clearMessages();
  }

  // Detectar cambios en el modo desde el padre
  ngOnChanges(changes: any) {
    if (changes.mode && !changes.mode.firstChange) {
      this.createFormForCurrentMode();
    }
    if (changes.isOpen && changes.isOpen.currentValue) {
      this.createFormForCurrentMode();
    }
  }

  private createForm(): FormGroup {
    const baseForm = {
      email: ['', [Validators.required, Validators.email]]
    };

    if (this.mode === 'login') {
      return this.fb.group({
        ...baseForm,
        password: ['', [Validators.required, Validators.minLength(6)]]
      });
    } else if (this.mode === 'register') {
      return this.fb.group({
        ...baseForm,
        displayName: ['', [Validators.required, Validators.minLength(2)]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]]
      }, { validators: this.passwordMatchValidator });
    } else if (this.mode === 'forgot-password') {
      return this.fb.group(baseForm);
    }

    return this.fb.group(baseForm);
  }

  // Validador personalizado para confirmar contraseña
  private passwordMatchValidator(group: FormGroup) {
    if (!group) return null;
    
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    
    if (password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    
    return null;
  }

  // Getters para el template
  get isLoginMode(): boolean {
    return this.mode === 'login';
  }

  get isRegisterMode(): boolean {
    return this.mode === 'register';
  }

  get isForgotPasswordMode(): boolean {
    return this.mode === 'forgot-password';
  }

  get modalTitle(): string {
    switch(this.mode) {
      case 'login': return 'Iniciar Sesión';
      case 'register': return 'Crear Cuenta';
      case 'forgot-password': return 'Restablecer Contraseña';
      default: return 'Autenticación';
    }
  }

  get submitButtonText(): string {
    switch(this.mode) {
      case 'login': return 'Iniciar Sesión';
      case 'register': return 'Registrarse';
      case 'forgot-password': return 'Enviar Email';
      default: return 'Continuar';
    }
  }

  get switchModeText(): string {
    if (this.isLoginMode) return '¿No tienes cuenta?';
    if (this.isRegisterMode) return '¿Ya tienes cuenta?';
    if (this.isForgotPasswordMode) return '¿Recordaste tu contraseña?';
    return '';
  }

  get switchModeButtonText(): string {
    if (this.isLoginMode) return 'Registrarse';
    if (this.isRegisterMode) return 'Iniciar Sesión';
    if (this.isForgotPasswordMode) return 'Volver al Login';
    return '';
  }

  // Métodos del formulario

  async onSubmit(): Promise<void> {
    if (this.authForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.clearMessages();
    
    const { email, password, displayName } = this.authForm.value;

    try {
      if (this.isLoginMode) {
        await this.authService.loginWithEmail(email, password);
        this.successMessage = '¡Bienvenido de vuelta!';
        this.closeModal();
      } else if (this.isRegisterMode) {
        await this.authService.registerWithEmail(email, password, displayName);
        this.successMessage = '¡Cuenta creada! Te hemos enviado un email de verificación. Revisa tu bandeja de entrada (y la carpeta de spam) para activar tu cuenta.';
        setTimeout(() => this.closeModal(), 4000);
      } else if (this.isForgotPasswordMode) {
        await this.authService.sendPasswordResetEmail(email);
        this.successMessage = '¡Email enviado! Revisa tu bandeja de entrada (y spam) para restablecer tu contraseña.';
        setTimeout(() => {
          this.mode = 'login';
          this.modeChange.emit('login');
          this.createFormForCurrentMode();
        }, 3000);
      }
    } catch (error: any) {
      this.errorMessage = this.getErrorMessage(error);
    }
  }

  async onGoogleLogin(): Promise<void> {
    this.clearMessages();
    
    try {
      await this.authService.loginWithGoogle();
      this.successMessage = '¡Bienvenido!';
      setTimeout(() => this.closeModal(), 1000);
    } catch (error: any) {
      // Solo mostrar error si no es que el usuario cerró la ventana
      if (error.code !== 'auth/popup-closed-by-user' && 
          error.code !== 'auth/cancelled-popup-request') {
        this.errorMessage = this.getErrorMessage(error);
      }
    }
  }

  // Métodos de utilidad

  switchMode(): void {
    let newMode: AuthModalMode;
    
    if (this.isLoginMode) {
      newMode = 'register';
    } else if (this.isRegisterMode) {
      newMode = 'login';
    } else if (this.isForgotPasswordMode) {
      newMode = 'login';
    } else {
      newMode = 'login';
    }
    
    this.mode = newMode;
    this.modeChange.emit(newMode);
    this.createFormForCurrentMode();
  }

  goToForgotPassword(): void {
    this.mode = 'forgot-password';
    this.modeChange.emit('forgot-password');
    this.createFormForCurrentMode();
  }

  closeModal(): void {
    this.close.emit();
    this.clearMessages();
    this.authForm.reset();
  }

  togglePasswordVisibility(field: 'password' | 'confirmPassword'): void {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.authForm.controls).forEach(key => {
      const control = this.authForm.get(key);
      control?.markAsTouched();
    });
  }

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  private getErrorMessage(error: any): string {
    // El AuthService ya maneja los errores, pero podemos personalizar aquí
    return error.message || 'Ha ocurrido un error inesperado';
  }

  // Métodos para validación en el template

  isFieldInvalid(fieldName: string): boolean {
    const field = this.authForm.get(fieldName);
    return !!(field?.invalid && field?.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.authForm.get(fieldName);
    
    if (field?.errors) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} es requerido`;
      }
      if (field.errors['email']) {
        return 'Email inválido';
      }
      if (field.errors['minlength']) {
        const minLength = field.errors['minlength'].requiredLength;
        return `Mínimo ${minLength} caracteres`;
      }
    }

    // Error de contraseñas no coinciden
    if (fieldName === 'confirmPassword' && this.authForm.errors?.['passwordMismatch']) {
      return 'Las contraseñas no coinciden';
    }
    
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      email: 'Email',
      password: 'Contraseña',
      displayName: 'Nombre completo',
      confirmPassword: 'Confirmar contraseña'
    };
    
    return displayNames[fieldName] || fieldName;
  }
}