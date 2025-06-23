import { Component } from '@angular/core';
import { AuthModalMode } from './components/auth-modal/auth-modal.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'reto140';
  
  // Estado del modal de autenticación
  showAuthModal = false;
  authModalMode: AuthModalMode = 'login';

  // Métodos para el modal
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
}
