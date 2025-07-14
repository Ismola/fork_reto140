// src/app/services/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // 🚀 Cambiar a tu URL de Railway
  private readonly apiUrl = 'https://reto140api-production.up.railway.app/api/auth';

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

  // Test de conexión (sin auth)
  testConnection(): Observable<any> {
    console.log('Probando conexión a:', `${this.apiUrl}/test`);
    return this.http.get(`${this.apiUrl}/test`);
  }

  // Health check de la API (sin auth)
  healthCheck(): Observable<any> {
    const healthUrl = 'https://reto140api-production.up.railway.app/health';
    console.log('Health check:', healthUrl);
    return this.http.get(healthUrl);
  }

  // Obtener usuario actual del backend (con auth)
  getCurrentUser(): Observable<any> {
    console.log('Obteniendo usuario actual desde API...');
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => {
        console.log('Headers preparados, haciendo request a /me');
        return this.http.get(`${this.apiUrl}/me`, { headers });
      })
    );
  }

  // Obtener estadísticas desde el backend
  getStats(): Observable<any> {
    console.log('Obteniendo estadísticas desde API...');
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.get(`${this.apiUrl}/stats`, { headers }))
    );
  }

  // Obtener workouts
  getWorkouts(): Observable<any> {
    console.log('Obteniendo workouts desde API...');
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.get(`${this.apiUrl}/workouts`, { headers }))
    );
  }

  // Actualizar perfil
  updateProfile(data: { displayName?: string; photoURL?: string }): Observable<any> {
    console.log('Actualizando perfil:', data);
    return from(this.getAuthHeaders()).pipe(
      switchMap(headers => this.http.put(`${this.apiUrl}/profile`, data, { headers }))
    );
  }

  // Agregar workout
  addWorkout(workout: { type: string; duration: number; intensity?: string; notes?: string }): Observable<any> {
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
}