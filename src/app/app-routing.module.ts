import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TestComponent } from './components/test/test/test.component';
import { FeedComponent } from './components/feed/feed.component';
import { ProfileEditComponent } from './components/profile-edit/profile-edit.component';

const routes: Routes = [
  { path: '', redirectTo: '/feed', pathMatch: 'full' },
  { path: 'feed', component: FeedComponent },
  { path: 'inicio', component: FeedComponent }, // Alias para el feed
  { path: 'perfil', component: ProfileEditComponent },
  { path: 'profile-edit', component: ProfileEditComponent }, // Alias
  { path: 'test', component: TestComponent },
  { path: '**', redirectTo: '/feed' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }