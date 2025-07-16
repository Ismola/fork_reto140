// src/app/components/profile-edit/profile-edit.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService, UserData } from '../../services/auth.service';
import { ApiService, UserProfile } from '../../services/api.service';

@Component({
  selector: 'app-profile-edit',
  templateUrl: './profile-edit.component.html',
  styleUrls: ['./profile-edit.component.css']
})
export class ProfileEditComponent implements OnInit, OnDestroy {
  
  // Exponer Math para el template
  Math = Math;
  
  private userSubscription: Subscription;
  
  // Estados
  currentUser: UserData | null = null;
  userProfile: UserProfile | null = null;
  isLoadingProfile = false;
  isSaving = false;
  
  // Formulario
  profileForm: FormGroup;
  
  // Opciones para selects
  goalOptions = [
    { value: 'lose_weight', label: 'Perder peso' },
    { value: 'gain_muscle', label: 'Ganar músculo' },
    { value: 'maintain_weight', label: 'Mantener peso' },
    { value: 'general_fitness', label: 'Fitness general' },
    { value: 'strength', label: 'Ganar fuerza' },
    { value: 'endurance', label: 'Mejorar resistencia' }
  ];
  
  genderOptions = [
    { value: 'male', label: 'Masculino' },
    { value: 'female', label: 'Femenino' },
    { value: 'other', label: 'Otro' }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {
    // Crear formulario
    this.profileForm = this.fb.group({
      displayName: ['', [Validators.required, Validators.minLength(2)]],
      age: ['', [Validators.min(13), Validators.max(120)]],
      weightKg: ['', [Validators.min(30), Validators.max(300)]],
      heightCm: ['', [Validators.min(100), Validators.max(250)]],
      weightGoalKg: ['', [Validators.min(30), Validators.max(300)]],
      primaryGoal: ['general_fitness'],
      gender: ['']
    });

    // Suscribirse a cambios del usuario
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.loadUserProfile();
      }
    });
  }

  ngOnInit() {
    console.log('✏️ Profile Edit component iniciado');
    if (this.authService.isLoggedIn) {
      this.loadUserProfile();
    }
  }

  ngOnDestroy() {
    this.userSubscription?.unsubscribe();
  }

  // Cargar perfil del usuario
  private async loadUserProfile(): Promise<void> {
    if (!this.authService.isLoggedIn) return;

    try {
      this.isLoadingProfile = true;
      console.log('📊 Cargando perfil para edición...');
      
      this.apiService.getProfile().subscribe({
        next: (response) => {
          if (!response.error) {
            this.userProfile = response.profile;
            this.populateForm();
            console.log('✅ Perfil cargado para edición:', this.userProfile);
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
      console.error('❌ Error en loadUserProfile:', error);
      this.isLoadingProfile = false;
    }
  }

  // Poblar formulario con datos existentes
  private populateForm(): void {
    if (!this.userProfile) return;

    this.profileForm.patchValue({
      displayName: this.userProfile.displayName || '',
      age: this.userProfile.age || '',
      weightKg: this.userProfile.weightKg || '',
      heightCm: this.userProfile.heightCm || '',
      weightGoalKg: this.userProfile.weightGoalKg || '',
      primaryGoal: this.userProfile.primaryGoal || 'general_fitness',
      gender: this.userProfile.gender || ''
    });
  }

  // Guardar cambios
  async onSaveProfile(): Promise<void> {
    if (this.profileForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    try {
      this.isSaving = true;
      console.log('💾 Guardando perfil...');

      const formData = this.profileForm.value;
      
      // Convertir valores vacíos a null y números
      const profileData = {
        displayName: formData.displayName.trim(),
        age: formData.age ? parseInt(formData.age) : undefined,
        weightKg: formData.weightKg ? parseFloat(formData.weightKg) : undefined,
        heightCm: formData.heightCm ? parseInt(formData.heightCm) : undefined,
        weightGoalKg: formData.weightGoalKg ? parseFloat(formData.weightGoalKg) : undefined,
        primaryGoal: formData.primaryGoal || undefined,
        gender: formData.gender || undefined
      };

      this.apiService.updateProfile(profileData).subscribe({
        next: (response) => {
          if (!response.error) {
            console.log('✅ Perfil actualizado exitosamente');
            this.showSuccessMessage();
            
            // Volver al feed después de 1.5 segundos
            setTimeout(() => {
              this.router.navigate(['/feed']);
            }, 1500);
          } else {
            console.error('❌ Error actualizando perfil:', response.message);
            this.showErrorMessage('Error al actualizar perfil');
          }
          this.isSaving = false;
        },
        error: (error) => {
          console.error('❌ Error guardando perfil:', error);
          this.showErrorMessage('Error de conexión al guardar');
          this.isSaving = false;
        }
      });

    } catch (error) {
      console.error('❌ Error en onSaveProfile:', error);
      this.showErrorMessage('Error inesperado');
      this.isSaving = false;
    }
  }

  // Cancelar edición
  onCancel(): void {
    this.router.navigate(['/feed']);
  }

  // Validaciones y utilidades
  private markFormGroupTouched(): void {
    Object.keys(this.profileForm.controls).forEach(key => {
      this.profileForm.get(key)?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.profileForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) return 'Este campo es obligatorio';
    if (field.errors['minlength']) return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
    if (field.errors['min']) return `Valor mínimo: ${field.errors['min'].min}`;
    if (field.errors['max']) return `Valor máximo: ${field.errors['max'].max}`;
    
    return 'Valor inválido';
  }

  // Calcular BMI en tiempo real
  get calculatedBMI(): number | null {
    const weight = this.profileForm.get('weightKg')?.value;
    const height = this.profileForm.get('heightCm')?.value;
    
    if (weight && height && weight > 0 && height > 0) {
      return this.apiService.calculateBMI(parseFloat(weight), parseInt(height));
    }
    
    return null;
  }

  get bmiCategory(): string {
    const bmi = this.calculatedBMI;
    return bmi ? this.apiService.getBMICategory(bmi) : '';
  }

  // Método para obtener color del BMI en el editor
  getBMIColor(): string {
    const bmi = this.calculatedBMI;
    if (!bmi) return '#666';
    
    if (bmi < 18.5) return '#3498db';   // Azul para bajo peso
    if (bmi < 25) return '#27ae60';     // Verde para normal  
    if (bmi < 30) return '#f39c12';     // Naranja para sobrepeso
    if (bmi < 35) return '#e67e22';     // Naranja oscuro para obesidad grado I
    if (bmi < 40) return '#e74c3c';     // Rojo para obesidad grado II
    return '#c0392b';                   // Rojo oscuro para obesidad grado III (mórbida)
  }

  // Diferencia de peso objetivo
  get weightDifference(): number | null {
    const currentWeight = this.profileForm.get('weightKg')?.value;
    const goalWeight = this.profileForm.get('weightGoalKg')?.value;
    
    if (currentWeight && goalWeight) {
      return parseFloat((parseFloat(currentWeight) - parseFloat(goalWeight)).toFixed(1));
    }
    
    return null;
  }

  // Mensajes
  private showSuccessMessage(): void {
    // Puedes implementar un toast/snackbar aquí
    alert('¡Perfil actualizado exitosamente! 🎉');
  }

  private showErrorMessage(message: string): void {
    // Puedes implementar un toast/snackbar aquí
    alert('❌ ' + message);
  }

  // Getters para el template
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  get userName(): string {
    return this.currentUser?.displayName || 
           this.currentUser?.email?.split('@')[0] || 
           'Usuario';
  }
}