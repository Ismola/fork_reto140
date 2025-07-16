import { Component } from '@angular/core';
import { AuthModalMode } from './components/auth-modal/auth-modal.component';
import { SwUpdate } from '@angular/service-worker';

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

  constructor(private swUpdate: SwUpdate) {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates.subscribe(event => {
        if (event.type === 'VERSION_READY') {
          // 🔥 Recarga automáticamente la página al detectar nueva versión
          console.log('Nueva versión detectada. Recargando...');
          window.location.reload();
        }
      });
    }
  }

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
