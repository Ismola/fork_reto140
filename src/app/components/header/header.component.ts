// src/app/components/header/header.component.ts
import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { Offcanvas } from 'bootstrap';
import { Subscription } from 'rxjs';
import { AuthService, UserData } from '../../services/auth.service';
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

  constructor(public authService: AuthService) {
    // Suscribirse a cambios en el usuario
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      
      // Reinicializar offcanvas si el usuario se loguea
      if (user && !this.bsOffcanvas) {
        setTimeout(() => this.initializeOffcanvas(), 100);
      }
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

  // Getters
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  get userName(): string {
    return this.currentUser?.displayName || 
           this.currentUser?.email?.split('@')[0] || 
           'Usuario';
  }

  get userEmail(): string {
    return this.currentUser?.email || '';
  }

  get userInitials(): string {
    return this.authService.getUserInitials();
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
    this.bsOffcanvas?.hide();
  }

  async logout(): Promise<void> {
    try {
      this.closeOffcanvas();
      await this.authService.logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  }

  navigateAndClose(route: string): void {
    this.closeOffcanvas();
    // Aquí implementarías la navegación con Router
    console.log(`Navegando a: ${route}`);
  }

  // Métodos de testing (remover en producción)
  simulateLogin(): void {
    // Este método ya no es necesario con Firebase
    console.log('Usar el modal de login real');
  }

  simulateLogout(): void {
    this.logout();
  }
}