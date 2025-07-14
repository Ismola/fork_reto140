// src/app/components/test/test.component.ts
import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-test',
  template: `
    <div class="test-container">
      <h1>🧪 Panel de Testing - RETO140</h1>
      
      <!-- Status de conexión -->
      <div class="status-section">
        <h2>📡 Status de Conexión</h2>
        <div class="status-cards">
          <div class="status-card" [class.success]="apiConnected" [class.error]="apiConnected === false">
            <h3>API Connection</h3>
            <p>{{ apiStatus }}</p>
          </div>
          <div class="status-card" [class.success]="healthCheck" [class.error]="healthCheck === false">
            <h3>Health Check</h3>
            <p>{{ healthStatus }}</p>
          </div>
        </div>
      </div>

      <!-- Info del usuario -->
      <div class="user-section">
        <h2>👤 Usuario Actual</h2>
        <div *ngIf="authService.currentUser; else noUser" class="user-info">
          <p><strong>Email:</strong> {{ authService.currentUser.email }}</p>
          <p><strong>Nombre:</strong> {{ authService.currentUser.displayName || 'Sin nombre' }}</p>
          <p><strong>UID:</strong> {{ authService.currentUser.uid }}</p>
          <p><strong>Email Verificado:</strong> 
            <span [class.verified]="authService.currentUser.emailVerified" 
                  [class.not-verified]="!authService.currentUser.emailVerified">
              {{ authService.currentUser.emailVerified ? '✅ Sí' : '❌ No' }}
            </span>
          </p>
        </div>
        <ng-template #noUser>
          <p class="no-user">❌ No hay usuario logueado</p>
        </ng-template>
      </div>

      <!-- Tests de API -->
      <div class="tests-section">
        <h2>🔧 Tests de API</h2>
        
        <!-- Tests básicos (sin auth) -->
        <div class="test-group">
          <h3>Tests Básicos (Sin Autenticación)</h3>
          <div class="test-buttons">
            <button (click)="testApiConnection()" [disabled]="loading">
              Test API Connection
            </button>
            <button (click)="testHealthCheck()" [disabled]="loading">
              Health Check
            </button>
          </div>
        </div>

        <!-- Tests con autenticación -->
        <div class="test-group">
          <h3>Tests con Autenticación</h3>
          <div class="test-buttons">
            <button (click)="testGetCurrentUser()" 
                    [disabled]="loading || !authService.isLoggedIn">
              Get Current User
            </button>
            <button (click)="testGetStats()" 
                    [disabled]="loading || !authService.isLoggedIn">
              Get Stats
            </button>
            <button (click)="testGetWorkouts()" 
                    [disabled]="loading || !authService.isLoggedIn">
              Get Workouts
            </button>
            <button (click)="testAddWorkout()" 
                    [disabled]="loading || !authService.isLoggedIn">
              Add Workout
            </button>
            <button (click)="testUpdateProfile()" 
                    [disabled]="loading || !authService.isLoggedIn">
              Update Profile
            </button>
          </div>
        </div>

        <!-- Acciones de usuario -->
        <div class="test-group" *ngIf="!authService.isLoggedIn">
          <h3>🔐 Autenticación</h3>
          <div class="auth-form">
            <input [(ngModel)]="testEmail" placeholder="Email" type="email">
            <input [(ngModel)]="testPassword" placeholder="Password" type="password">
            <button (click)="testLogin()" [disabled]="loading">
              Login
            </button>
            <button (click)="testGoogleLogin()" [disabled]="loading">
              Login con Google
            </button>
          </div>
        </div>

        <div class="test-group" *ngIf="authService.isLoggedIn">
          <h3>🚪 Sesión</h3>
          <button (click)="testLogout()" [disabled]="loading">
            Logout
          </button>
        </div>
      </div>

      <!-- Log de resultados -->
      <div class="results-section">
        <h2>📋 Log de Resultados</h2>
        <div class="console-log">
          <div *ngFor="let log of logs" 
               [class.success]="log.type === 'success'"
               [class.error]="log.type === 'error'"
               [class.info]="log.type === 'info'"
               class="log-entry">
            <span class="timestamp">{{ log.timestamp }}</span>
            <span class="message">{{ log.message }}</span>
            <pre *ngIf="log.data" class="data">{{ log.data }}</pre>
          </div>
        </div>
        <button (click)="clearLogs()" class="clear-logs">Limpiar Log</button>
      </div>
    </div>
  `,
  styles: [`
    .test-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    h1 {
      color: #2c3e50;
      text-align: center;
      margin-bottom: 30px;
    }

    h2 {
      color: #34495e;
      border-bottom: 2px solid #3498db;
      padding-bottom: 10px;
    }

    .status-section {
      margin-bottom: 30px;
    }

    .status-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
    }

    .status-card {
      padding: 15px;
      border: 2px solid #ddd;
      border-radius: 8px;
      text-align: center;
    }

    .status-card.success {
      border-color: #27ae60;
      background-color: #d5f4e6;
    }

    .status-card.error {
      border-color: #e74c3c;
      background-color: #fadbd8;
    }

    .user-section {
      margin-bottom: 30px;
    }

    .user-info {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 8px;
      border-left: 4px solid #3498db;
    }

    .verified {
      color: #27ae60;
      font-weight: bold;
    }

    .not-verified {
      color: #e74c3c;
      font-weight: bold;
    }

    .no-user {
      color: #e74c3c;
      font-style: italic;
    }

    .tests-section {
      margin-bottom: 30px;
    }

    .test-group {
      margin-bottom: 25px;
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
      background: #fafafa;
    }

    .test-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 15px;
    }

    .auth-form {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 15px;
    }

    button {
      padding: 10px 15px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
    }

    button:hover:not(:disabled) {
      background: #2980b9;
    }

    button:disabled {
      background: #bdc3c7;
      cursor: not-allowed;
    }

    input {
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
    }

    .results-section {
      margin-top: 30px;
    }

    .console-log {
      background: #2c3e50;
      color: #ecf0f1;
      padding: 15px;
      border-radius: 8px;
      max-height: 400px;
      overflow-y: auto;
      font-family: 'Courier New', monospace;
      font-size: 12px;
    }

    .log-entry {
      margin-bottom: 10px;
      padding: 5px;
      border-radius: 3px;
    }

    .log-entry.success {
      background: rgba(39, 174, 96, 0.2);
    }

    .log-entry.error {
      background: rgba(231, 76, 60, 0.2);
    }

    .log-entry.info {
      background: rgba(52, 152, 219, 0.2);
    }

    .timestamp {
      color: #95a5a6;
      font-size: 10px;
      margin-right: 10px;
    }

    .data {
      margin-top: 5px;
      padding: 5px;
      background: rgba(0, 0, 0, 0.3);
      border-radius: 3px;
      font-size: 10px;
      white-space: pre-wrap;
    }

    .clear-logs {
      margin-top: 10px;
      background: #e74c3c;
    }

    .clear-logs:hover {
      background: #c0392b;
    }
  `]
})
export class TestComponent implements OnInit {
  
  apiConnected: boolean | null = null;
  healthCheck: boolean | null = null;
  apiStatus = 'Checking...';
  healthStatus = 'Checking...';
  loading = false;

  // Para testing de login
  testEmail = 'test@example.com';
  testPassword = 'password123';

  // Log de resultados
  logs: Array<{
    timestamp: string;
    type: 'success' | 'error' | 'info';
    message: string;
    data?: string;
  }> = [];

  constructor(
    public authService: AuthService,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    this.log('info', '🚀 Componente de testing iniciado');
    this.autoTest();
  }

  // Auto-test al cargar
  autoTest() {
    this.testApiConnection();
    this.testHealthCheck();
  }

  // Tests básicos (sin auth)
  testApiConnection() {
    this.log('info', '🔍 Probando conexión a API...');
    this.loading = true;

    this.apiService.testConnection().subscribe({
      next: (data) => {
        this.apiConnected = true;
        this.apiStatus = '✅ Conectado';
        this.log('success', '✅ API conectada exitosamente', JSON.stringify(data, null, 2));
        this.loading = false;
      },
      error: (error) => {
        this.apiConnected = false;
        this.apiStatus = '❌ Error';
        this.log('error', '❌ Error conectando API', error.message || error);
        this.loading = false;
      }
    });
  }

  testHealthCheck() {
    this.log('info', '🏥 Probando health check...');
    this.loading = true;

    this.apiService.healthCheck().subscribe({
      next: (data) => {
        this.healthCheck = true;
        this.healthStatus = '✅ Healthy';
        this.log('success', '✅ Health check exitoso', JSON.stringify(data, null, 2));
        this.loading = false;
      },
      error: (error) => {
        this.healthCheck = false;
        this.healthStatus = '❌ Unhealthy';
        this.log('error', '❌ Error en health check', error.message || error);
        this.loading = false;
      }
    });
  }

  // Tests con autenticación
  testGetCurrentUser() {
    this.log('info', '👤 Obteniendo usuario actual desde API...');
    this.loading = true;

    this.apiService.getCurrentUser().subscribe({
      next: (user) => {
        this.log('success', '✅ Usuario obtenido desde API', JSON.stringify(user, null, 2));
        this.loading = false;
      },
      error: (error) => {
        this.log('error', '❌ Error obteniendo usuario', error.message || error);
        this.loading = false;
      }
    });
  }

  testGetStats() {
    this.log('info', '📊 Obteniendo estadísticas...');
    this.loading = true;

    this.apiService.getStats().subscribe({
      next: (stats) => {
        this.log('success', '✅ Estadísticas obtenidas', JSON.stringify(stats, null, 2));
        this.loading = false;
      },
      error: (error) => {
        this.log('error', '❌ Error obteniendo estadísticas', error.message || error);
        this.loading = false;
      }
    });
  }

  testGetWorkouts() {
    this.log('info', '💪 Obteniendo workouts...');
    this.loading = true;

    this.apiService.getWorkouts().subscribe({
      next: (workouts) => {
        this.log('success', '✅ Workouts obtenidos', JSON.stringify(workouts, null, 2));
        this.loading = false;
      },
      error: (error) => {
        this.log('error', '❌ Error obteniendo workouts', error.message || error);
        this.loading = false;
      }
    });
  }

  testAddWorkout() {
    this.log('info', '➕ Agregando workout de prueba...');
    this.loading = true;

    const testWorkout = {
      type: 'Cardio Test',
      duration: 25,
      intensity: 'Medium',
      notes: `Workout de prueba - ${new Date().toLocaleTimeString()}`
    };

    this.apiService.addWorkout(testWorkout).subscribe({
      next: (result) => {
        this.log('success', '✅ Workout agregado', JSON.stringify(result, null, 2));
        this.loading = false;
      },
      error: (error) => {
        this.log('error', '❌ Error agregando workout', error.message || error);
        this.loading = false;
      }
    });
  }

  testUpdateProfile() {
    this.log('info', '✏️ Actualizando perfil...');
    this.loading = true;

    const profileUpdate = {
      displayName: `Usuario Test - ${new Date().toLocaleTimeString()}`
    };

    this.apiService.updateProfile(profileUpdate).subscribe({
      next: (result) => {
        this.log('success', '✅ Perfil actualizado', JSON.stringify(result, null, 2));
        this.loading = false;
      },
      error: (error) => {
        this.log('error', '❌ Error actualizando perfil', error.message || error);
        this.loading = false;
      }
    });
  }

  // Tests de autenticación
  async testLogin() {
    if (!this.testEmail || !this.testPassword) {
      this.log('error', '❌ Email y password requeridos');
      return;
    }

    this.log('info', `🔐 Intentando login con ${this.testEmail}...`);
    this.loading = true;

    try {
      await this.authService.loginWithEmail(this.testEmail, this.testPassword);
      this.log('success', '✅ Login exitoso');
    } catch (error: any) {
      this.log('error', '❌ Error en login', error.message || error);
    } finally {
      this.loading = false;
    }
  }

  async testGoogleLogin() {
    this.log('info', '🔐 Intentando login con Google...');
    this.loading = true;

    try {
      await this.authService.loginWithGoogle();
      this.log('success', '✅ Login con Google exitoso');
    } catch (error: any) {
      this.log('error', '❌ Error en login con Google', error.message || error);
    } finally {
      this.loading = false;
    }
  }

  async testLogout() {
    this.log('info', '🚪 Cerrando sesión...');
    this.loading = true;

    try {
      await this.authService.logout();
      this.log('success', '✅ Logout exitoso');
    } catch (error: any) {
      this.log('error', '❌ Error en logout', error.message || error);
    } finally {
      this.loading = false;
    }
  }

  // Utilidades
  private log(type: 'success' | 'error' | 'info', message: string, data?: any) {
    const timestamp = new Date().toLocaleTimeString();
    this.logs.unshift({
      timestamp,
      type,
      message,
      data: data ? (typeof data === 'string' ? data : JSON.stringify(data, null, 2)) : undefined
    });

    // Mantener solo los últimos 50 logs
    if (this.logs.length > 50) {
      this.logs = this.logs.slice(0, 50);
    }

    // También logear en consola
    console.log(`[${timestamp}] ${message}`, data || '');
  }

  clearLogs() {
    this.logs = [];
    this.log('info', '🗑️ Log limpiado');
  }
}