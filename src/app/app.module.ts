import { NgModule, isDevMode } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms'; // ✅ Ya lo tienes

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ServiceWorkerModule } from '@angular/service-worker';
import { HeaderComponent } from './components/header/header.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';

// AngularFire v7 imports (compatibles con Angular 16)
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { TestComponent } from './components/test/test/test.component';
import { Test1Component } from './components/test/test1/test1.component';
import { FeedComponent } from './components/feed/feed.component';
import { ProfileEditComponent } from './components/profile-edit/profile-edit.component';

const firebaseConfig = {
  apiKey: "AIzaSyCgxNBwiDC6c0GbG9XL85yy9t7tGsy5yqU",
  authDomain: "reto140.firebaseapp.com",
  projectId: "reto140",
  storageBucket: "reto140.firebasestorage.app",
  messagingSenderId: "834861571660",
  appId: "1:834861571660:web:1f1eb0803b4916f0a79ee9",
  measurementId: "G-7EQGXYYZ4E"
};

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    AuthModalComponent,
    TestComponent,
    Test1Component,
    FeedComponent,
    ProfileEditComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule, // ✅ Agregado a imports para [(ngModel)]
    HttpClientModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    }),
    BrowserAnimationsModule,
    AngularFireModule.initializeApp(firebaseConfig),
    AngularFireAuthModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }