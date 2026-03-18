import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <ion-content class="login-content" [fullscreen]="true">
      <div class="login-wrapper">
        <!-- Background decoration -->
        <div class="bg-orb orb-1"></div>
        <div class="bg-orb orb-2"></div>
        <div class="bg-orb orb-3"></div>

        <div class="login-container animate-fade-in-up">
          <!-- Logo & Title -->
          <div class="brand">
            <div class="logo-icon">
              <ion-icon name="game-controller"></ion-icon>
            </div>
            <h1 class="gradient-text">MyGameLog</h1>
            <p class="tagline">Tu biblioteca definitiva de videojuegos</p>
          </div>

          <!-- Login Form -->
          <div class="glass-card-static login-card">
            <div class="form-group" *ngIf="!isRegister">
              <h2>Iniciar Sesión</h2>
              <p class="subtitle">Accede a tu colección de juegos</p>
            </div>
            <div class="form-group" *ngIf="isRegister">
              <h2>Crear Cuenta</h2>
              <p class="subtitle">Únete a la comunidad gamer</p>
            </div>

            <!-- Google Button -->
            <button class="google-btn" (click)="loginWithGoogle()" [disabled]="loading">
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continuar con Google
            </button>

            <div class="divider">
              <span>o</span>
            </div>

            <!-- Email Form -->
            <div class="input-group" *ngIf="isRegister">
              <ion-icon name="person-outline"></ion-icon>
              <input type="text" placeholder="Nombre de usuario"
                     [(ngModel)]="displayName" autocomplete="name">
            </div>

            <div class="input-group">
              <ion-icon name="mail-outline"></ion-icon>
              <input type="email" placeholder="Email"
                     [(ngModel)]="email" autocomplete="email">
            </div>

            <div class="input-group">
              <ion-icon name="lock-closed-outline"></ion-icon>
              <input [type]="showPassword ? 'text' : 'password'" placeholder="Contraseña"
                     [(ngModel)]="password" autocomplete="current-password">
              <ion-icon
                [name]="showPassword ? 'eye-off-outline' : 'eye-outline'"
                class="toggle-password"
                (click)="showPassword = !showPassword">
              </ion-icon>
            </div>

            <p class="error-msg" *ngIf="errorMessage">
              <ion-icon name="alert-circle-outline"></ion-icon>
              {{ errorMessage }}
            </p>

            <button class="btn-primary submit-btn" (click)="submit()" [disabled]="loading">
              <span *ngIf="!loading">{{ isRegister ? 'Crear Cuenta' : 'Iniciar Sesión' }}</span>
              <ion-spinner *ngIf="loading" name="crescent"></ion-spinner>
            </button>

            <p class="toggle-mode">
              {{ isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?' }}
              <a (click)="toggleMode()">{{ isRegister ? 'Inicia sesión' : 'Regístrate' }}</a>
            </p>
          </div>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .login-content {
      --background: var(--bg-primary);
    }

    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      padding: var(--space-lg);
    }

    .bg-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.3;
      z-index: 0;
    }

    .orb-1 {
      width: 300px;
      height: 300px;
      background: var(--accent-primary);
      top: -100px;
      right: -50px;
    }

    .orb-2 {
      width: 250px;
      height: 250px;
      background: var(--accent-secondary);
      bottom: -80px;
      left: -60px;
    }

    .orb-3 {
      width: 200px;
      height: 200px;
      background: var(--accent-tertiary);
      top: 40%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .login-container {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 420px;
    }

    .brand {
      text-align: center;
      margin-bottom: var(--space-xl);

      .logo-icon {
        width: 72px;
        height: 72px;
        background: var(--accent-gradient);
        border-radius: var(--radius-xl);
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto var(--space-md);
        box-shadow: 0 8px 30px rgba(124, 58, 237, 0.4);

        ion-icon {
          font-size: 2rem;
          color: white;
        }
      }

      h1 {
        font-size: 2.2rem;
        font-weight: 800;
        margin-bottom: var(--space-xs);
      }

      .tagline {
        color: var(--text-secondary);
        font-size: 0.95rem;
      }
    }

    .login-card {
      padding: var(--space-xl);

      h2 {
        font-size: 1.3rem;
        margin-bottom: var(--space-xs);
      }

      .subtitle {
        color: var(--text-secondary);
        font-size: 0.85rem;
        margin-bottom: var(--space-lg);
      }
    }

    .google-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-sm);
      padding: 12px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid var(--glass-border);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-family: var(--font-body);
      font-size: 0.95rem;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-base);

      &:hover {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.2);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .divider {
      display: flex;
      align-items: center;
      margin: var(--space-lg) 0;

      &::before, &::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--glass-border);
      }

      span {
        padding: 0 var(--space-md);
        color: var(--text-muted);
        font-size: 0.85rem;
      }
    }

    .input-group {
      display: flex;
      align-items: center;
      gap: var(--space-md);
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--glass-border);
      border-radius: var(--radius-md);
      padding: 0 var(--space-md);
      margin-bottom: var(--space-md);
      transition: all var(--transition-fast);

      &:focus-within {
        border-color: var(--accent-primary);
        background: rgba(255, 255, 255, 0.08);
      }

      ion-icon {
        font-size: 1.2rem;
        color: var(--text-muted);
        flex-shrink: 0;
        margin-top: -1px;
      }

      .toggle-password {
        cursor: pointer;
        &:hover { color: var(--text-secondary); }
      }

      input {
        flex: 1;
        background: transparent !important;
        border: none;
        color: var(--text-primary);
        font-family: var(--font-body);
        font-size: 0.95rem;
        padding: 16px 0;
        outline: none;

        &::placeholder {
          color: var(--text-muted);
        }

        &:-webkit-autofill,
        &:-webkit-autofill:hover, 
        &:-webkit-autofill:focus {
          -webkit-text-fill-color: var(--text-primary);
          -webkit-box-shadow: 0 0 0px 1000px #12122a inset;
          transition: background-color 5000s ease-in-out 0s;
        }
      }
    }

    .error-msg {
      display: flex;
      align-items: center;
      gap: var(--space-xs);
      color: var(--accent-tertiary);
      font-size: 0.85rem;
      margin-bottom: var(--space-md);

      ion-icon { font-size: 1rem; }
    }

    .submit-btn {
      width: 100%;
      padding: 14px;
      font-size: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-sm);
      margin-bottom: var(--space-md);

      ion-spinner {
        width: 20px;
        height: 20px;
        --color: white;
      }
    }

    .toggle-mode {
      text-align: center;
      color: var(--text-secondary);
      font-size: 0.9rem;

      a {
        color: var(--accent-primary-light);
        font-weight: 600;
        cursor: pointer;
        margin-left: 4px;
      }
    }
  `]
})
export class LoginPage {
  email = '';
  password = '';
  displayName = '';
  isRegister = false;
  showPassword = false;
  loading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async loginWithGoogle(): Promise<void> {
    try {
      this.loading = true;
      this.errorMessage = '';
      await this.authService.loginWithGoogle();
      this.router.navigate(['/tabs/dashboard']);
    } catch (error: any) {
      this.errorMessage = this.getErrorMessage(error.code);
    } finally {
      this.loading = false;
    }
  }

  async submit(): Promise<void> {
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor completa todos los campos';
      return;
    }

    try {
      this.loading = true;
      this.errorMessage = '';

      if (this.isRegister) {
        await this.authService.registerWithEmail(this.email, this.password, this.displayName || 'Gamer');
      } else {
        await this.authService.loginWithEmail(this.email, this.password);
      }

      this.router.navigate(['/tabs/dashboard']);
    } catch (error: any) {
      this.errorMessage = this.getErrorMessage(error.code);
    } finally {
      this.loading = false;
    }
  }

  toggleMode(): void {
    this.isRegister = !this.isRegister;
    this.errorMessage = '';
  }

  private getErrorMessage(code: string): string {
    const messages: Record<string, string> = {
      'auth/user-not-found': 'No existe una cuenta con este email',
      'auth/wrong-password': 'Contraseña incorrecta',
      'auth/invalid-login-credentials': 'Email o contraseña incorrectos',
      'auth/email-already-in-use': 'Este email ya está registrado',
      'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
      'auth/invalid-email': 'Email inválido',
      'auth/popup-closed-by-user': 'Inicio de sesión cancelado',
    };
    return messages[code] || 'Error al iniciar sesión. Intenta de nuevo.';
  }
}
