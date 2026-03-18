import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map } from 'rxjs';
import { LibraryService, LibraryStats } from '../../core/services/library.service';
import { RawgService } from '../../core/services/rawg.service';
import { AuthService } from '../../core/services/auth.service';
import { GameLibrary } from '../../shared/models/library.model';
import { RawgGame } from '../../shared/models/game.model';

@Component({
  selector: 'app-dashboard',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>
          <span class="gradient-text">MyGameLog</span>
        </ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content [fullscreen]="true">
      <div class="page-container">
        <!-- Welcome -->
        <div class="welcome-section animate-fade-in-up">
          <h1>Hola, {{ (authService.userProfile$ | async)?.displayName || 'Gamer' }} 👋</h1>
          <p class="welcome-sub">Aquí está tu resumen de hoy</p>
        </div>

        <!-- Stats Cards -->
        <div class="stats-grid animate-fade-in-up animate-delay-2">
          <div class="stat-card" *ngFor="let stat of statCards; let i = index"
               [style.--accent]="stat.color">
            <div class="stat-icon">
              <ion-icon [name]="stat.icon"></ion-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stat.value }}</span>
              <span class="stat-label">{{ stat.label }}</span>
            </div>
          </div>
        </div>

        <!-- Continue Playing -->
        <div class="section animate-fade-in-up animate-delay-4" *ngIf="playingGames.length > 0">
          <div class="section-header">
            <h2>🎮 Jugando ahora</h2>
            <span class="see-all" (click)="goToLibrary('playing')">Ver todo</span>
          </div>
          <div class="games-scroll">
            <div class="playing-card glass-card" *ngFor="let game of playingGames"
                 (click)="openGameDetail(game.rawgId)">
              <img [src]="game.backgroundImage" [alt]="game.name"
                   loading="lazy" onerror="this.src='assets/placeholder.jpg'">
              <div class="playing-info">
                <span class="playing-name">{{ game.name }}</span>
                <span class="status-badge playing">Jugando</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Popular Games -->
        <div class="section animate-fade-in-up animate-delay-6">
          <div class="section-header">
            <h2>🔥 Populares</h2>
            <span class="see-all" (click)="goToExplore()">Ver más</span>
          </div>
          <div class="games-scroll">
            <div class="game-card-mini" *ngFor="let game of popularGames"
                 (click)="openGameDetail(game.id)">
              <div class="card-image">
                <img [src]="game.background_image" [alt]="game.name"
                     loading="lazy" onerror="this.src='assets/placeholder.jpg'">
                <div class="card-overlay">
                  <span class="card-rating" *ngIf="game.metacritic">
                    {{ game.metacritic }}
                  </span>
                </div>
              </div>
              <span class="card-title">{{ game.name }}</span>
            </div>
          </div>
        </div>

        <!-- New Releases -->
        <div class="section animate-fade-in-up animate-delay-8">
          <div class="section-header">
            <h2>✨ Nuevos lanzamientos</h2>
            <span class="see-all" (click)="goToExplore()">Ver más</span>
          </div>
          <div class="games-scroll">
            <div class="game-card-mini" *ngFor="let game of newReleases"
                 (click)="openGameDetail(game.id)">
              <div class="card-image">
                <img [src]="game.background_image" [alt]="game.name"
                     loading="lazy" onerror="this.src='assets/placeholder.jpg'">
                <div class="card-overlay">
                  <span class="card-rating" *ngIf="game.metacritic">
                    {{ game.metacritic }}
                  </span>
                </div>
              </div>
              <span class="card-title">{{ game.name }}</span>
            </div>
          </div>
        </div>

        <!-- Recent in Library -->
        <div class="section animate-fade-in-up animate-delay-10" *ngIf="recentGames.length > 0">
          <div class="section-header">
            <h2>📚 Recién agregados</h2>
            <span class="see-all" (click)="goToLibrary()">Ver biblioteca</span>
          </div>
          <div class="games-scroll">
            <div class="game-card-mini" *ngFor="let game of recentGames"
                 (click)="openGameDetail(game.rawgId)">
              <div class="card-image">
                <img [src]="game.backgroundImage" [alt]="game.name"
                     loading="lazy" onerror="this.src='assets/placeholder.jpg'">
                <div class="card-overlay">
                  <span class="status-badge" [ngClass]="game.status">{{ getStatusLabel(game.status) }}</span>
                </div>
              </div>
              <span class="card-title">{{ game.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .welcome-section {
      margin-bottom: var(--space-xl);
      h1 {
        font-size: 1.6rem;
        font-weight: 800;
        margin-bottom: var(--space-xs);
      }
      .welcome-sub {
        color: var(--text-secondary);
        font-size: 0.95rem;
      }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-md);
      margin-bottom: var(--space-xl);

      @media (min-width: 600px) {
        grid-template-columns: repeat(4, 1fr);
      }
    }

    .stat-card {
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      border-radius: var(--radius-lg);
      padding: var(--space-md);
      display: flex;
      align-items: center;
      gap: var(--space-md);
      transition: all var(--transition-base);

      &:hover {
        background: var(--bg-card-hover);
        transform: translateY(-2px);
      }

      .stat-icon {
        width: 44px;
        height: 44px;
        border-radius: var(--radius-md);
        background: color-mix(in srgb, var(--accent) 15%, transparent);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        ion-icon {
          font-size: 1.3rem;
          color: var(--accent);
        }
      }

      .stat-info {
        display: flex;
        flex-direction: column;

        .stat-value {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 800;
          line-height: 1;
          color: var(--text-primary);
        }

        .stat-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
      }
    }

    .section {
      margin-bottom: var(--space-xl);
    }

    .playing-card {
      width: 280px;
      padding: 0 !important;
      overflow: hidden;
      cursor: pointer;
      border-radius: var(--radius-lg);

      img {
        width: 100%;
        height: 140px;
        object-fit: cover;
      }

      .playing-info {
        padding: var(--space-sm) var(--space-md);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-sm);

        .playing-name {
          font-weight: 600;
          font-size: 0.9rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }

    .game-card-mini {
      width: 150px;
      cursor: pointer;
      flex-shrink: 0;
      transition: all var(--transition-base);

      &:hover {
        transform: translateY(-6px);
        
        .card-image img {
          transform: scale(1.1);
        }
      }

      .card-image {
        position: relative;
        border-radius: var(--radius-lg);
        overflow: hidden;
        aspect-ratio: 3/4.5;
        margin-bottom: var(--space-sm);
        border: 1px solid var(--glass-border);
        background: var(--bg-card);

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform var(--transition-slow);
        }

        .card-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: var(--space-sm);
          background: linear-gradient(transparent, rgba(0,0,0,0.8));
          display: flex;
          justify-content: flex-end;
          align-items: flex-end;
        }

        .card-rating {
          background: rgba(16, 185, 129, 0.9);
          color: white;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: var(--radius-sm);
        }
      }

      .card-title {
        font-size: 0.85rem;
        font-weight: 600;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        line-height: 1.3;
      }
    }
  `]
})
export class DashboardPage implements OnInit {
  statCards: { icon: string; value: number; label: string; color: string }[] = [];
  playingGames: GameLibrary[] = [];
  recentGames: GameLibrary[] = [];
  popularGames: RawgGame[] = [];
  newReleases: RawgGame[] = [];

  constructor(
    public authService: AuthService,
    private libraryService: LibraryService,
    private rawgService: RawgService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load stats
    this.libraryService.getStats().subscribe(stats => {
      this.statCards = [
        { icon: 'game-controller-outline', value: stats.total, label: 'Total juegos', color: '#7c3aed' },
        { icon: 'play-outline', value: stats.playing, label: 'Jugando', color: '#06b6d4' },
        { icon: 'checkmark-circle-outline', value: stats.completed, label: 'Completados', color: '#10b981' },
        { icon: 'heart-outline', value: stats.favorites, label: 'Favoritos', color: '#f43f5e' }
      ];
    });

    // Load playing games
    this.libraryService.getGamesByStatus('playing').subscribe(games => {
      this.playingGames = games.slice(0, 10);
    });

    // Load recent additions
    this.libraryService.getUserLibrary().subscribe(games => {
      this.recentGames = games.slice(0, 10);
    });

    // Load popular from RAWG
    this.rawgService.getPopularGames(1, 10).subscribe(res => {
      this.popularGames = res.results;
    });

    // Load new releases from RAWG
    this.rawgService.getNewReleases(1, 10).subscribe(res => {
      this.newReleases = res.results;
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      backlog: 'Backlog',
      playing: 'Jugando',
      completed: 'Completado'
    };
    return labels[status] || status;
  }

  openGameDetail(gameId: number): void {
    this.router.navigate(['/tabs/explore/game', gameId]);
  }

  goToExplore(): void {
    this.router.navigate(['/tabs/explore']);
  }

  goToLibrary(status?: string): void {
    this.router.navigate(['/tabs/library'], status ? { queryParams: { status } } : {});
  }
}
