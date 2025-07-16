// src/app/services/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';

// Interfaces para tipado
export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  emailVerified: boolean;
  age?: number;
  weightKg?: number;
  heightCm?: number;
  weightGoalKg?: number;
  primaryGoal?: string;
  gender?: string;
  currentStreak: number;
  totalWorkouts: number;
  joinedAt: string;
  lastLoginAt?: string;
  isActive: boolean;
}

export interface UserStats {
  currentStreak: number;
  totalWorkouts: number;
  joinedDaysAgo: number;
  lastLogin?: string;
  isActive: boolean;
  bmi?: number;
  weightProgress?: number;
}

export interface ProfileUpdateData {
  displayName?: string;
  photoURL?: string;
  age?: number;
  weightKg?: number;
  heightCm?: number;
  weightGoalKg?: number;
  primaryGoal?: string;
  gender?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // 🔧 Configuración de URLs - Cambia según donde estés desarrollando
  private readonly apiUrl = 'https://reto140api-production.up.railway.app/api/auth'; // ✅ PRODUCCIÓN (Railway)
  // private readonly apiUrl = 'http://localhost:3000/api/auth';                     // 🛠️ LOCAL (descomenta para desarrollo local)
  
  private readonly healthUrl = 'https://reto140api-production.up.railway.app/health'; // ✅ PRODUCCIÓN
  // private readonly healthUrl = 'http://localhost:3000/health';                      // 🛠️ LOCAL

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private async getAuthHeaders(): Promise<HttpHeaders> {
    try {
      const user = await this.authService.afAuth.currentUser;
      
      if (!user) {
        throw new Error('Usuario no autenticado');
      }
      
      const token = await user.getIdToken();
      console.log('Token obtenido para API:', token ? 'Token válido' : 'Sin token');
      
      return new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      });
    } catch (error) {
      console.error('Error obteniendo headers de auth:', error);
      throw error;
    }
  }

  // ========== ENDPOINTS PÚBLICOS (sin auth) ==========

  // Test de conexión
  testConnection(): Observable<any> {
    console.log('Probando conexión a:', `${this.apiUrl}/test`);
    return this.http.get(`${this.apiUrl}/test`);
  }

  // Health check de la API
  healthCheck(): Observable<any> {
    console.log('Health check:', this.healthUrl);
    return this.http.get(this.healthUrl);
  }

  // ========== ENDPOINTS DE USUARIO (con auth) ==========

  // Obtener usuario básico (compatibilidad hacia atrás)
  getCurrentUser(): Observable<any> {
    console.log('Obteniendo usuario actual desde API...');
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => {
        console.log('Headers preparados, haciendo request a /me');
        return this.http.get(`${this.apiUrl}/me`, { headers });
      })
    );
  }

  // ¡NUEVO! Obtener perfil completo
  getProfile(): Observable<{ error: boolean; message: string; profile: UserProfile }> {
    console.log('Obteniendo perfil completo desde API...');
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.get<{ error: boolean; message: string; profile: UserProfile }>(`${this.apiUrl}/profile`, { headers }))
    );
  }

  // Obtener estadísticas (mejoradas)
  getStats(): Observable<{ error: boolean; message: string; stats: UserStats }> {
    console.log('Obteniendo estadísticas desde API...');
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.get<{ error: boolean; message: string; stats: UserStats }>(`${this.apiUrl}/stats`, { headers }))
    );
  }

  // ========== ENDPOINTS DE PERFIL ==========

  // Actualizar perfil (expandido)
  updateProfile(data: ProfileUpdateData): Observable<any> {
    console.log('Actualizando perfil:', data);
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.put(`${this.apiUrl}/profile`, data, { headers }))
    );
  }

  // Métodos específicos para actualizar campos individuales
  updateBasicInfo(data: { displayName?: string; photoURL?: string }): Observable<any> {
    return this.updateProfile(data);
  }

  updatePhysicalInfo(data: { 
    age?: number; 
    weightKg?: number; 
    heightCm?: number; 
    gender?: string 
  }): Observable<any> {
    return this.updateProfile(data);
  }

  updateGoals(data: { 
    weightGoalKg?: number; 
    primaryGoal?: string 
  }): Observable<any> {
    return this.updateProfile(data);
  }

  // ========== ENDPOINTS DE WORKOUTS ==========

  // Obtener workouts
  getWorkouts(): Observable<any> {
    console.log('Obteniendo workouts desde API...');
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.get(`${this.apiUrl}/workouts`, { headers }))
    );
  }

  // Agregar workout
  addWorkout(workout: { 
    type: string; 
    duration: number; 
    intensity?: string; 
    notes?: string 
  }): Observable<any> {
    console.log('Agregando workout:', workout);
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.post(`${this.apiUrl}/workout`, workout, { headers }))
    );
  }

  // Actualizar racha
  updateStreak(increment: boolean): Observable<any> {
    console.log('Actualizando racha:', increment ? 'incrementar' : 'resetear');
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.put(`${this.apiUrl}/streak`, { increment }, { headers }))
    );
  }

  // ========== MÉTODOS DE UTILIDAD ==========

  // Calcular BMI localmente (backup)
  calculateBMI(weightKg: number, heightCm: number): number {
    if (!weightKg || !heightCm) return 0;
    const heightM = heightCm / 100;
    return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
  }

  // Obtener categoría de BMI
  getBMICategory(bmi: number): string {
    if (bmi < 18.5) return 'Bajo peso';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Sobrepeso';
    if (bmi < 35) return 'Obesidad Grado I';
    if (bmi < 40) return 'Obesidad Grado II';
    return 'Obesidad Grado III';
  }

  // Formatear objetivo principal
  formatPrimaryGoal(goal: string): string {
    const goals: { [key: string]: string } = {
      'lose_weight': 'Perder peso',
      'gain_muscle': 'Ganar músculo',
      'maintain_weight': 'Mantener peso',
      'general_fitness': 'Fitness general',
      'strength': 'Ganar fuerza',
      'endurance': 'Mejorar resistencia'
    };
    return goals[goal] || goal;
  }
}