// src/app/components/feed/feed.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService, UserData } from '../../services/auth.service';
import { ApiService, UserProfile, UserStats } from '../../services/api.service';

@Component({
  selector: 'app-feed',
  templateUrl: './feed.component.html',
  styleUrls: ['./feed.component.css']
})
export class FeedComponent implements OnInit, OnDestroy {
  
  // Exponer Math para el template
  Math = Math;
  
  private userSubscription: Subscription;
  
  // Estados
  currentUser: UserData | null = null;
  userProfile: UserProfile | null = null;
  userStats: UserStats | null = null;
  isLoadingProfile = false;
  isLoadingStats = false;
  
  // Datos calculados
  bmi: number | null = null;
  bmiCategory: string = '';
  weightProgress: number | null = null;
  
  constructor(
    public authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {
    // Suscribirse a cambios del usuario
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.loadUserData();
      } else {
        this.clearUserData();
      }
    });
  }

  ngOnInit() {
    console.log('🏠 Feed component iniciado');
    // Si ya hay usuario logueado, cargar datos
    if (this.authService.isLoggedIn) {
      this.loadUserData();
    }
  }

  ngOnDestroy() {
    this.userSubscription?.unsubscribe();
  }

  // Cargar datos del usuario
  private async loadUserData(): Promise<void> {
    await Promise.all([
      this.loadProfile(),
      this.loadStats()
    ]);
    this.calculateDerivedData();
  }

  // Cargar perfil completo
  private async loadProfile(): Promise<void> {
    if (!this.authService.isLoggedIn) return;

    try {
      this.isLoadingProfile = true;
      console.log('📊 Cargando perfil...');
      
      this.apiService.getProfile().subscribe({
        next: (response) => {
          if (!response.error) {
            this.userProfile = response.profile;
            console.log('✅ Perfil cargado:', this.userProfile);
          } else {
            console.error('❌ Error en respuesta del perfil:', response.message);
          }
          this.isLoadingProfile = false;
        },
        error: (error) => {
          console.error('❌ Error cargando perfil:', error);
          this.isLoadingProfile = false;
        }
      });
    } catch (error) {
      console.error('❌ Error en loadProfile:', error);
      this.isLoadingProfile = false;
    }
  }

  // Cargar estadísticas
  private async loadStats(): Promise<void> {
    if (!this.authService.isLoggedIn) return;

    try {
      this.isLoadingStats = true;
      console.log('📈 Cargando estadísticas...');
      
      this.apiService.getStats().subscribe({
        next: (response) => {
          if (!response.error) {
            this.userStats = response.stats;
            console.log('✅ Stats cargadas:', this.userStats);
          } else {
            console.error('❌ Error en respuesta de stats:', response.message);
          }
          this.isLoadingStats = false;
        },
        error: (error) => {
          console.error('❌ Error cargando stats:', error);
          this.isLoadingStats = false;
        }
      });
    } catch (error) {
      console.error('❌ Error en loadStats:', error);
      this.isLoadingStats = false;
    }
  }

  // Calcular datos derivados
  private calculateDerivedData(): void {
    if (this.userProfile?.weightKg && this.userProfile?.heightCm && 
        this.userProfile.weightKg > 0 && this.userProfile.heightCm > 0) {
      this.bmi = this.apiService.calculateBMI(this.userProfile.weightKg, this.userProfile.heightCm);
      this.bmiCategory = this.apiService.getBMICategory(this.bmi);
    }

    if (this.userProfile?.weightKg && this.userProfile?.weightGoalKg && 
        this.userProfile.weightKg > 0 && this.userProfile.weightGoalKg > 0) {
      this.weightProgress = parseFloat((this.userProfile.weightKg - this.userProfile.weightGoalKg).toFixed(1));
    }
  }

  // Limpiar datos del usuario
  private clearUserData(): void {
    this.userProfile = null;
    this.userStats = null;
    this.bmi = null;
    this.bmiCategory = '';
    this.weightProgress = null;
    this.isLoadingProfile = false;
    this.isLoadingStats = false;
  }

  // Getters para la plantilla
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  get userName(): string {
    return this.userProfile?.displayName || 
           this.currentUser?.displayName || 
           this.currentUser?.email?.split('@')[0] || 
           'Usuario';
  }

  get userInitials(): string {
    return this.authService.getUserInitials();
  }

  get hasPhysicalData(): boolean {
    return !!(this.userProfile?.age || this.userProfile?.weightKg || this.userProfile?.heightCm);
  }

  get hasGoals(): boolean {
    return !!(this.userProfile?.primaryGoal || this.userProfile?.weightGoalKg);
  }

  get hasStats(): boolean {
    return !!(this.userStats?.totalWorkouts || this.userStats?.currentStreak);
  }

  get joinedDaysAgo(): number {
    if (!this.userStats?.joinedDaysAgo) return 0;
    return this.userStats.joinedDaysAgo;
  }

  get primaryGoalFormatted(): string {
    if (!this.userProfile?.primaryGoal) return 'Sin objetivo definido';
    return this.apiService.formatPrimaryGoal(this.userProfile.primaryGoal);
  }

  // Métodos para acciones
  async refreshData(): Promise<void> {
    console.log('🔄 Refrescando datos del feed...');
    await this.loadUserData();
  }

  openProfileEdit(): void {
    console.log('✏️ Navegando a edición de perfil');
    this.router.navigate(['/perfil']);
  }

  addQuickWorkout(): void {
    console.log('💪 Agregar workout rápido');
    // Aquí puedes implementar un modal de workout rápido o navegación
    alert('🚧 Función de workout en desarrollo');
  }

  viewProgress(): void {
    console.log('📊 Ver progreso detallado');
    // Aquí puedes implementar navegación a página de progreso
    alert('🚧 Página de progreso en desarrollo');
  }

  // Métodos de utilidad para la plantilla
  formatWeight(weight: number | undefined): string {
    return weight ? `${weight} kg` : 'No definido';
  }

  formatHeight(height: number | undefined): string {
    return height ? `${height} cm` : 'No definido';
  }

  formatAge(age: number | undefined): string {
    return age ? `${age} años` : 'No definida';
  }

  // 🔧 FUNCIONES DE COLOR CORREGIDAS
  getBMIColor(): string {
    if (!this.bmi || this.bmi <= 0) return '#666666';
    
    // Rangos de BMI con colores más específicos
    if (this.bmi < 18.5) return '#3498db';     // Azul - Bajo peso
    if (this.bmi < 25) return '#27ae60';       // Verde - Normal  
    if (this.bmi < 30) return '#f39c12';       // Naranja - Sobrepeso
    if (this.bmi < 35) return '#e67e22';       // Naranja oscuro - Obesidad I
    if (this.bmi < 40) return '#e74c3c';       // Rojo - Obesidad II
    return '#c0392b';                          // Rojo oscuro - Obesidad III
  }

  getStreakColor(): string {
    const streak = this.userStats?.currentStreak || 0;
    
    if (streak === 0) return '#666666';        // Gris - Sin racha
    if (streak >= 30) return '#c0392b';        // Rojo oscuro - Más de 30 días
    if (streak >= 14) return '#e74c3c';        // Rojo - Más de 2 semanas
    if (streak >= 7) return '#f39c12';         // Naranja - Una semana
    if (streak >= 3) return '#e67e22';         // Naranja oscuro - 3+ días
    return '#3498db';                          // Azul - Primeros días
  }

  getProgressIcon(): string {
    if (!this.weightProgress || this.weightProgress === 0) return 'target';
    
    // Si el progreso es positivo = aumentó peso
    if (this.weightProgress > 0) return 'arrow-up';
    // Si el progreso es negativo = perdió peso  
    if (this.weightProgress < 0) return 'arrow-down';
    return 'check-circle';
  }


  // 🆕 NUEVAS FUNCIONES AUXILIARES PARA MEJORAR LOS COLORES

  // Obtener color según el tipo de objetivo
  getGoalColor(): string {
    if (!this.userProfile?.primaryGoal) return '#39ff14';
    
    const goalColors: { [key: string]: string } = {
      'lose_weight': '#e74c3c',        // Rojo para perder peso
      'gain_muscle': '#2ecc71',        // Verde para ganar músculo
      'maintain_weight': '#3498db',    // Azul para mantener
      'general_fitness': '#9b59b6',    // Morado para fitness general
      'strength': '#e67e22',           // Naranja para fuerza
      'endurance': '#f39c12'           // Amarillo para resistencia
    };
    
    return goalColors[this.userProfile.primaryGoal] || '#39ff14';
  }

  getWeightProgressColor(): string {
    if (!this.userProfile?.weightKg || !this.userProfile?.weightGoalKg) return '#39ff14';
    
    const current = this.userProfile.weightKg;
    const goal = this.userProfile.weightGoalKg;
    const difference = Math.abs(current - goal);
    
    // OBJETIVO ALCANZADO - VERDE BRILLANTE
    if (current === goal) return '#27ae60';
    
    // COLORES MOTIVANTES según cercanía al objetivo
    if (difference <= 1) return '#27ae60';    // 🟢 VERDE - ¡Casi perfecto!
    if (difference <= 3) return '#2ecc71';    // 🟢 VERDE CLARO - ¡Muy cerca!
    if (difference <= 5) return '#f39c12';    // 🟡 AMARILLO - Buen progreso
    if (difference <= 10) return '#e67e22';   // 🟠 NARANJA - Progreso moderado
    return '#e74c3c';                         // 🔴 ROJO - Aún hay trabajo por hacer
  }

  getProgressText(): string {
    if (!this.userProfile?.weightKg || !this.userProfile?.weightGoalKg) return '';
    
    const current = this.userProfile.weightKg;
    const goal = this.userProfile.weightGoalKg;
    const difference = Math.abs(current - goal);
    
    // ¡OBJETIVO ALCANZADO! 🎉
    if (current === goal) return '¡Objetivo alcanzado perfectamente! 🎉';
    
    if (this.userProfile.primaryGoal === 'lose_weight' && current > goal) {
      // Mensajes motivantes según la cercanía
      if (difference <= 1) return '¡Casi ahí! Solo te falta 1 kg 🔥';
      if (difference <= 3) return `¡Muy cerca! Te faltan ${difference} kg 💪`;
      if (difference <= 5) return `¡Buen progreso! Te faltan ${difference} kg 🎯`;
      if (difference <= 10) return `Te faltan ${difference} kg para tu objetivo 📈`;
      return `Te faltan ${difference} kg - ¡Puedes hacerlo! 🚀`;
    }
    
    if (this.userProfile.primaryGoal === 'gain_muscle' && current < goal) {
      if (difference <= 1) return '¡Casi ahí! Solo te falta 1 kg 🔥';
      if (difference <= 3) return `¡Muy cerca! Te faltan ${difference} kg 💪`;
      if (difference <= 5) return `¡Buen progreso! Te faltan ${difference} kg 🎯`;
      return `Te faltan ${difference} kg para tu objetivo 📈`;
    }
    
    if (this.userProfile.primaryGoal === 'maintain_weight') {
      if (difference <= 1) return '¡Peso perfecto! Muy bien mantenido 🎯';
      if (difference <= 2) return `Solo ${difference} kg de diferencia - ¡Excelente! 👌`;
      return `${difference} kg de tu peso ideal`;
    }
    
    return `${current > goal ? 'Sobran' : 'Faltan'} ${difference} kg`;
  }

  // 🆕 FUNCIÓN EXTRA: Obtener emoji motivante
  getMotivationalEmoji(): string {
    if (!this.userProfile?.weightKg || !this.userProfile?.weightGoalKg) return '';
    
    const current = this.userProfile.weightKg;
    const goal = this.userProfile.weightGoalKg;
    const difference = Math.abs(current - goal);
    
    if (current === goal) return '🏆';         // Objetivo alcanzado
    if (difference <= 1) return '🔥';          // Muy cerca
    if (difference <= 3) return '💪';          // Cerca
    if (difference <= 5) return '🎯';          // Buen progreso
    if (difference <= 10) return '📈';         // Progreso moderado
    return '🚀';                               // Empezando el viaje
  }


  // Obtener emoji según la racha
  getStreakEmoji(): string {
    const streak = this.userStats?.currentStreak || 0;
    
    if (streak === 0) return '😴';
    if (streak >= 30) return '🏆';
    if (streak >= 14) return '🔥';
    if (streak >= 7) return '💪';
    if (streak >= 3) return '⭐';
    return '🌱';
  }

  // Color para el estado de verificación
  getVerificationColor(): string {
    return this.currentUser?.emailVerified ? '#27ae60' : '#f1c40f';
  }
}