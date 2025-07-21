// src/app/components/header/header.component.ts
import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router'; // AÑADIR ESTA LÍNEA
import { Offcanvas } from 'bootstrap';
import { Subscription } from 'rxjs';
import { AuthService, UserData } from '../../services/auth.service';
import { ApiService, UserProfile } from '../../services/api.service';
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
  userProfile: UserProfile | null = null;
  isLoadingProfile = false;

  constructor(
    public authService: AuthService,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private router: Router // AÑADIR ESTA LÍNEA
  ) {
    // Suscribirse a cambios en el usuario
    this.userSubscription = this.authService.currentUser$.subscribe(async user => {
      console.log('🔄 Estado de usuario cambió:', user ? 'LOGUEADO' : 'DESLOGUEADO');
      
      this.currentUser = user;
      
      if (user) {
        // Usuario logueado - obtener perfil completo
        await this.loadUserProfile();
        
        // Reinicializar offcanvas si el usuario se loguea
        if (!this.bsOffcanvas) {
          setTimeout(() => this.initializeOffcanvas(), 100);
        }
      } else {
        // Usuario deslogueado - limpiar todo
        console.log('🧹 Limpiando datos de usuario...');
        this.userProfile = null;
        this.isLoadingProfile = false;
        
        // Destruir offcanvas
        if (this.bsOffcanvas) {
          this.bsOffcanvas.dispose();
          this.bsOffcanvas = undefined;
        }
      }
      
      // Forzar detección de cambios
      setTimeout(() => this.cdr.detectChanges(), 0);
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

  // Cargar perfil completo del usuario
  private async loadUserProfile(): Promise<void> {
    if (!this.authService.isLoggedIn) return;

    try {
      this.isLoadingProfile = true;
      console.log('🔄 Cargando perfil completo desde API...');
      
      this.apiService.getProfile().subscribe({
        next: (response) => {
          if (!response.error) {
            this.userProfile = response.profile;
            console.log('✅ Perfil cargado:', this.userProfile);
          } else {
            console.error('❌ Error en respuesta del perfil:', response.message);
          }
          this.isLoadingProfile = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('❌ Error cargando perfil:', error);
          this.isLoadingProfile = false;
          this.cdr.detectChanges();
        }
      });
    } catch (error) {
      console.error('❌ Error en loadUserProfile:', error);
      this.isLoadingProfile = false;
    }
  }

  // Getters mejorados
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  get userName(): string {
    return this.userProfile?.displayName || 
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
    if (!this.userProfile) return null;
    
    return {
      totalWorkouts: this.userProfile.totalWorkouts || 0,
      currentStreak: this.userProfile.currentStreak || 0,
      joinedDaysAgo: this.calculateDaysAgo(this.userProfile.joinedAt),
      // Datos adicionales del perfil
      hasPhysicalData: !!(this.userProfile.age || this.userProfile.weightKg || this.userProfile.heightCm),
      hasGoals: !!(this.userProfile.primaryGoal || this.userProfile.weightGoalKg)
    };
  }

  get userPhysicalData(): any {
    if (!this.userProfile) return null;
    
    return {
      age: this.userProfile.age,
      weight: this.userProfile.weightKg,
      height: this.userProfile.heightCm,
      weightGoal: this.userProfile.weightGoalKg,
      primaryGoal: this.userProfile.primaryGoal,
      gender: this.userProfile.gender,
      bmi: this.calculateBMI()
    };
  }

  // Métodos de utilidad
  private calculateDaysAgo(dateString: string): number {
    if (!dateString) return 0;
    const diffTime = new Date().getTime() - new Date(dateString).getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  private calculateBMI(): number | null {
    if (!this.userProfile?.weightKg || !this.userProfile?.heightCm) return null;
    return this.apiService.calculateBMI(this.userProfile.weightKg, this.userProfile.heightCm);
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
        // AÑADIR: Forzar limpieza del backdrop
        setTimeout(() => {
          const backdrop = document.querySelector('.offcanvas-backdrop');
          if (backdrop) {
            backdrop.remove();
          }
          // Eliminar classes del body que pueden causar problemas
          document.body.classList.remove('modal-open', 'offcanvas-open');
          document.body.style.overflow = '';
          document.body.style.paddingRight = '';
        }, 300);
      } catch (error) {
        console.log('Offcanvas ya cerrado o elemento no existe');
      }
    }
  }

  async logout(): Promise<void> {
    try {
      console.log('🚪 Iniciando logout...');
      
      this.closeOffcanvas();
      
      // Limpiar datos inmediatamente
      this.userProfile = null;
      this.currentUser = null;
      this.isLoadingProfile = false;
      
      // Forzar actualización de la vista
      this.cdr.detectChanges();
      
      await this.authService.logout();
      
      console.log('✅ Logout completado');
    } catch (error) {
      console.error('❌ Error al cerrar sesión:', error);
    }
  }

  // MÉTODO CORREGIDO CON NAVEGACIÓN REAL
  navigateAndClose(route: string): void {
    console.log(`🧭 Navegando a: ${route}`);
    
    // Cerrar offcanvas primero
    this.closeOffcanvas();
    
    // Navegar después de un pequeño delay para que se cierre bien el offcanvas
    setTimeout(() => {
      this.router.navigate([route]).then(() => {
        console.log(`✅ Navegación completada a: ${route}`);
        
        // Asegurar que no queden elementos modales
        this.cleanupModalElements();
        
        // Forzar actualización
        this.cdr.detectChanges();
      }).catch((error) => {
        console.error(`❌ Error navegando a ${route}:`, error);
      });
    }, 250);
  }

  // NUEVO MÉTODO PARA LIMPIAR ELEMENTOS MODALES
  private cleanupModalElements(): void {
    // Eliminar backdrops huérfanos
    const backdrops = document.querySelectorAll('.offcanvas-backdrop, .modal-backdrop');
    backdrops.forEach(backdrop => backdrop.remove());
    
    // Limpiar classes del body
    document.body.classList.remove('modal-open', 'offcanvas-open');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    
    // Resetear el z-index del contenido principal
    const mainContent = document.querySelector('main, .main-content, .container');
    if (mainContent instanceof HTMLElement) {
      mainContent.style.zIndex = '';
    }
  }

  // Métodos para verificación de email
  async sendVerificationEmail(): Promise<void> {
    try {
      await this.authService.sendVerificationEmail();
      console.log('📧 Email de verificación enviado');
    } catch (error) {
      console.error('❌ Error enviando verificación:', error);
    }
  }

  async checkEmailVerification(): Promise<void> {
    try {
      const user = await this.authService.afAuth.currentUser;
      if (user) {
        await user.reload();
        if (user.emailVerified) {
          console.log('✅ Email verificado exitosamente');
          // Recargar perfil para actualizar estado
          await this.loadUserProfile();
          alert('¡Email verificado exitosamente! 🎉');
        } else {
          alert('El email aún no ha sido verificado. Por favor, haz clic en el enlace que enviamos a tu correo.');
        }
      }
    } catch (error) {
      console.error('❌ Error verificando email:', error);
    }
  }

  // Método para refrescar perfil manualmente
  async refreshProfile(): Promise<void> {
    console.log('🔄 Refrescando perfil...');
    await this.loadUserProfile();
  }

  // Formatear objetivo para mostrar
  formatGoal(goal: string | undefined): string {
    if (!goal) return 'Sin objetivo definido';
    return this.apiService.formatPrimaryGoal(goal);
  }
}