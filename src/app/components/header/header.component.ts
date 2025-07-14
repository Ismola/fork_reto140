// src/app/components/header/header.component.ts
import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Offcanvas } from 'bootstrap';
import { Subscription } from 'rxjs';
import { AuthService, UserData } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { AuthModalMode } from '../auth-modal/auth-modal.component';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements AfterViewInit, OnDestroy {
  
  @ViewChild('userMenu') userMenuElement!: ElementRef;
  
  private bsOffcanvas: Offcanvas | undefined;
  private userSubscription: Subscription;
  
  // Estado del modal de autenticación
  showAuthModal = false;
  authModalMode: AuthModalMode = 'login';
  
  // Datos del usuario
  currentUser: UserData | null = null;
  backendUserData: any = null;

  constructor(
    public authService: AuthService,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef // ← NUEVO: Para forzar detección
  ) {
    // Suscribirse a cambios en el usuario
    this.userSubscription = this.authService.currentUser$.subscribe(async user => {
      console.log('🔄 Estado de usuario cambió:', user ? 'LOGUEADO' : 'DESLOGUEADO');
      
      this.currentUser = user;
      
      if (user) {
        // Usuario logueado - sincronizar con backend
        await this.syncWithBackend();
        
        // Reinicializar offcanvas si el usuario se loguea
        if (!this.bsOffcanvas) {
          setTimeout(() => this.initializeOffcanvas(), 100);
        }
      } else {
        // Usuario deslogueado - limpiar todo
        console.log('🧹 Limpiando datos de usuario...');
        this.backendUserData = null;
        
        // Destruir offcanvas
        if (this.bsOffcanvas) {
          this.bsOffcanvas.dispose();
          this.bsOffcanvas = undefined;
        }
      }
      
      // NUEVO: Forzar detección de cambios
      this.cdr.detectChanges();
    });
  }

  ngAfterViewInit() {
    this.initializeOffcanvas();
  }

  ngOnDestroy() {
    this.userSubscription?.unsubscribe();
    this.bsOffcanvas?.dispose();
  }

  private initializeOffcanvas() {
    if (this.isLoggedIn && this.userMenuElement) {
      this.bsOffcanvas = new Offcanvas(this.userMenuElement.nativeElement);
    }
  }

  // Sincronizar con backend
  private async syncWithBackend(): Promise<void> {
    if (!this.authService.isLoggedIn) return;

    try {
      console.log('🔄 Sincronizando usuario con backend...');
      
      this.apiService.getCurrentUser().subscribe({
        next: (response) => {
          if (!response.error) {
            this.backendUserData = response.user;
            console.log('✅ Usuario sincronizado con backend:', this.backendUserData);
            this.cdr.detectChanges(); // ← NUEVO: Detectar cambios después de sincronizar
          }
        },
        error: (error) => {
          console.error('❌ Error sincronizando con backend:', error);
        }
      });
    } catch (error) {
      console.error('❌ Error en sincronización:', error);
    }
  }

  // Getters
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  get userName(): string {
    return this.backendUserData?.displayName || 
           this.currentUser?.displayName || 
           this.currentUser?.email?.split('@')[0] || 
           'Usuario';
  }

  get userEmail(): string {
    return this.currentUser?.email || '';
  }

  get userInitials(): string {
    return this.authService.getUserInitials();
  }

  get userStats(): any {
    return this.backendUserData ? {
      totalWorkouts: this.backendUserData.totalWorkouts || 0,
      currentStreak: this.backendUserData.currentStreak || 0,
      joinedDaysAgo: Math.floor((new Date().getTime() - new Date(this.backendUserData.joinedAt).getTime()) / (1000 * 60 * 60 * 24))
    } : null;
  }

  // Métodos del modal de autenticación
  openLoginModal(): void {
    this.authModalMode = 'login';
    this.showAuthModal = true;
  }

  openRegisterModal(): void {
    this.authModalMode = 'register';
    this.showAuthModal = true;
  }

  closeAuthModal(): void {
    this.showAuthModal = false;
  }

  onAuthModalModeChange(mode: AuthModalMode): void {
    this.authModalMode = mode;
  }

  // Métodos para usuarios logueados
  closeOffcanvas(): void {
    if (this.bsOffcanvas) {
      try {
        this.bsOffcanvas.hide();
      } catch (error) {
        // Ignorar errores de Bootstrap cuando el elemento no existe
        console.log('Offcanvas ya cerrado o elemento no existe');
      }
    }
  }

  async logout(): Promise<void> {
    try {
      console.log('🚪 Iniciando logout...');
      
      this.closeOffcanvas();
      
      // Limpiar datos inmediatamente
      this.backendUserData = null;
      this.currentUser = null;
      
      // Forzar actualización de la vista
      this.cdr.detectChanges();
      
      await this.authService.logout();
      
      console.log('✅ Logout completado');
    } catch (error) {
      console.error('❌ Error al cerrar sesión:', error);
    }
  }

  navigateAndClose(route: string): void {
    this.closeOffcanvas();
    console.log(`Navegando a: ${route}`);
  }

  // Métodos para verificación de email
  async sendVerificationEmail(): Promise<void> {
    try {
      await this.authService.sendVerificationEmail();
    } catch (error) {
      console.error('Error enviando verificación:', error);
    }
  }

  async checkEmailVerification(): Promise<void> {
    try {
      const user = await this.authService.afAuth.currentUser;
      if (user) {
        await user.reload();
        if (user.emailVerified) {
          alert('¡Email verificado exitosamente! 🎉');
          await this.syncWithBackend();
        } else {
          alert('El email aún no ha sido verificado. Por favor, haz clic en el enlace que enviamos a tu correo.');
        }
      }
    } catch (error) {
      console.error('Error verificando email:', error);
    }
  }
}