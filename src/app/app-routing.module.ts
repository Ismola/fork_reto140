import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TestComponent } from './components/test/test/test.component';

const routes: Routes = [
  { path: '', redirectTo: '/test', pathMatch: 'full' }, // Redirige a test por defecto
  { path: 'test', component: TestComponent },
  { path: '**', redirectTo: '/test' } // Catch-all: redirige rutas no encontradas
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }