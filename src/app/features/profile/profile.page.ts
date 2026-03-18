import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { LibraryService, LibraryStats } from '../../core/services/library.service';
import { UserProfile } from '../../shared/models/user.model';

@Component({
  selector: 'app-profile',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Mi Perfil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content [fullscreen]="true">
      <div class="page-container">
        <!-- Profile Header -->
        <div class="profile-header glass-card-static animate-fade-in-up">
          <div class="avatar-wrapper">
            <img [src]="(userProfile$ | async)?.photoURL || 'https://ui-avatars.com/api/?name=' + ((userProfile$ | async)?.displayName || 'G') + '&background=7c3aed&color=fff&size=128'"
                 [alt]="(userProfile$ | async)?.displayName"
                 class="avatar-img">
            <div class="avatar-glow"></div>
          </div>
          <h2>{{ (userProfile$ | async)?.displayName || 'Gamer' }}</h2>
          <p class="email">{{ (userProfile$ | async)?.email }}</p>
        </div>

        <!-- Stats -->
        <div class="profile-stats animate-fade-in-up animate-delay-2">
          <div class="prof-stat">
            <span class="prof-stat-value">{{ stats?.total || 0 }}</span>
            <span class="prof-stat-label">Juegos</span>
          </div>
          <div class="prof-stat">
            <span class="prof-stat-value">{{ stats?.completed || 0 }}</span>
            <span class="prof-stat-label">Completados</span>
          </div>
          <div class="prof-stat">
            <span class="prof-stat-value">{{ stats?.playing || 0 }}</span>
            <span class="prof-stat-label">Jugando</span>
          </div>
          <div class="prof-stat">
            <span class="prof-stat-value">{{ stats?.favorites || 0 }}</span>
            <span class="prof-stat-label">Favoritos</span>
          </div>
        </div>

        <!-- Completion Rate -->
        <div class="completion-card glass-card-static animate-fade-in-up animate-delay-4"
             *ngIf="stats && stats.total > 0">
          <div class="completion-header">
            <h3>Tasa de completado</h3>
            <span class="completion-pct">{{ completionRate }}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="completionRate"></div>
          </div>
          <p class="completion-detail">
            {{ stats.completed }} de {{ stats.total }} juegos completados
          </p>
        </div>

        <!-- Menu Options -->
        <div class="profile-menu animate-fade-in-up animate-delay-6">
          <div class="menu-item" (click)="goToLibrary()">
            <ion-icon name="library-outline" color="primary"></ion-icon>
            <span>Mi Biblioteca</span>
            <ion-icon name="chevron-forward-outline" class="chevron"></ion-icon>
          </div>
          <div class="menu-item" (click)="goToExplore()">
            <ion-icon name="search-outline" color="secondary"></ion-icon>
            <span>Explorar Juegos</span>
            <ion-icon name="chevron-forward-outline" class="chevron"></ion-icon>
          </div>
          <div class="menu-item logout" (click)="confirmLogout()">
            <ion-icon name="log-out-outline"></ion-icon>
            <span>Cerrar Sesión</span>
            <ion-icon name="chevron-forward-outline" class="chevron"></ion-icon>
          </div>
        </div>

        <!-- App Info -->
        <div class="app-info animate-fade-in-up animate-delay-8">
          <p>MyGameLog v1.0.0</p>
          <p>Powered by RAWG API</p>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .profile-header {
      text-align: center;
      padding: var(--space-xl) var(--space-lg) !important;
      margin-bottom: var(--space-lg);

      .avatar-wrapper {
        position: relative;
        width: 96px;
        height: 96px;
        margin: 0 auto var(--space-md);

        .avatar-img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid var(--accent-primary);
          position: relative;
          z-index: 1;
        }

        .avatar-glow {
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          background: var(--accent-gradient);
          opacity: 0.3;
          filter: blur(12px);
          z-index: 0;
        }
      }

      h2 {
        font-size: 1.4rem;
        font-weight: 800;
        margin-bottom: var(--space-xs);
      }

      .email {
        color: var(--text-muted);
        font-size: 0.9rem;
      }
    }

    .profile-stats {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--space-sm);
      margin-bottom: var(--space-lg);

      .prof-stat {
        text-align: center;
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-md);
        padding: var(--space-md) var(--space-sm);

        .prof-stat-value {
          display: block;
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 800;
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .prof-stat-label {
          font-size: 0.7rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
      }
    }

    .completion-card {
      margin-bottom: var(--space-lg);

      .completion-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: var(--space-md);

        h3 { font-size: 1rem; margin: 0; }

        .completion-pct {
          font-family: var(--font-display);
          font-size: 1.3rem;
          font-weight: 800;
          color: var(--accent-success);
        }
      }

      .progress-bar {
        width: 100%;
        height: 8px;
        background: rgba(255,255,255,0.06);
        border-radius: var(--radius-full);
        overflow: hidden;
        margin-bottom: var(--space-sm);

        .progress-fill {
          height: 100%;
          background: var(--accent-gradient);
          border-radius: var(--radius-full);
          transition: width 1s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      }

      .completion-detail {
        font-size: 0.8rem;
        color: var(--text-muted);
      }
    }

    .profile-menu {
      display: flex;
      flex-direction: column;
      gap: var(--space-sm);
      margin-bottom: var(--space-xl);

      .menu-item {
        display: flex;
        align-items: center;
        gap: var(--space-md);
        padding: var(--space-md) var(--space-lg);
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-md);
        cursor: pointer;
        transition: all var(--transition-base);

        &:hover {
          background: var(--bg-card-hover);
          transform: translateX(4px);
        }

        ion-icon:first-child {
          font-size: 1.3rem;
        }

        span {
          flex: 1;
          font-weight: 500;
        }

        .chevron {
          color: var(--text-muted);
          font-size: 1rem;
        }

        &.logout {
          border-color: rgba(244, 63, 94, 0.15);

          ion-icon:first-child {
            color: var(--accent-tertiary);
          }

          span {
            color: var(--accent-tertiary);
          }

          &:hover {
            background: rgba(244, 63, 94, 0.08);
          }
        }
      }
    }

    .app-info {
      text-align: center;
      padding: var(--space-lg) 0;

      p {
        color: var(--text-muted);
        font-size: 0.8rem;
        line-height: 1.8;
      }
    }
  `]
})
export class ProfilePage implements OnInit {
  userProfile$: Observable<UserProfile | null>;
  stats: LibraryStats | null = null;
  completionRate = 0;

  constructor(
    private authService: AuthService,
    private libraryService: LibraryService,
    private router: Router,
    private alertCtrl: AlertController
  ) {
    this.userProfile$ = this.authService.userProfile$;
  }

  ngOnInit(): void {
    this.libraryService.getStats().subscribe(stats => {
      this.stats = stats;
      this.completionRate = stats.total > 0
        ? Math.round((stats.completed / stats.total) * 100)
        : 0;
    });
  }

  goToLibrary(): void {
    this.router.navigate(['/tabs/library']);
  }

  goToExplore(): void {
    this.router.navigate(['/tabs/explore']);
  }

  async confirmLogout(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro de que quieres cerrar sesión?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Cerrar Sesión',
          role: 'destructive',
          handler: async () => {
            await this.authService.logout();
            this.router.navigate(['/auth/login']);
          }
        }
      ]
    });
    await alert.present();
  }
}
