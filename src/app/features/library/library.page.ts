import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ActionSheetController, ToastController } from '@ionic/angular';
import { Observable, BehaviorSubject, switchMap, combineLatest, map } from 'rxjs';
import { LibraryService } from '../../core/services/library.service';
import { GameLibrary, GameStatus } from '../../shared/models/library.model';

type LibraryFilter = 'all' | GameStatus | 'favorites';

@Component({
  selector: 'app-library',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Mi Biblioteca</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content [fullscreen]="true">
      <div class="library-segments">
        <ion-segment scrollable="true" [value]="currentFilter" (ionChange)="onFilterChange($event)">
          <ion-segment-button value="all">
            <ion-label>Todo</ion-label>
          </ion-segment-button>
          <ion-segment-button value="backlog">
            <ion-label>Backlog</ion-label>
          </ion-segment-button>
          <ion-segment-button value="playing">
            <ion-label>Jugando</ion-label>
          </ion-segment-button>
          <ion-segment-button value="completed">
            <ion-label>Listo</ion-label>
          </ion-segment-button>
          <ion-segment-button value="favorites">
            <ion-label>❤️</ion-label>
          </ion-segment-button>
        </ion-segment>
      </div>

      <div class="page-container">
        <!-- Search within library -->
        <ion-searchbar
          placeholder="Buscar en tu biblioteca..."
          [debounce]="300"
          (ionInput)="onLibrarySearch($event)">
        </ion-searchbar>

        <!-- Games Count -->
        <div class="library-count" *ngIf="filteredGames.length > 0">
          <span>{{ filteredGames.length }} {{ filteredGames.length === 1 ? 'juego' : 'juegos' }}</span>
        </div>

        <!-- Library Grid -->
        <div class="library-list">
          <div class="library-item glass-card animate-fade-in-up"
               *ngFor="let game of filteredGames; let i = index"
               [class]="'animate-delay-' + ((i % 10) + 1)"
               (click)="openDetail(game)">
            <div class="item-image">
              <img [src]="game.backgroundImage" [alt]="game.name"
                   loading="lazy" onerror="this.src='assets/placeholder.jpg'">
              <button class="fav-btn" (click)="toggleFav($event, game)"
                      [class.active]="game.isFavorite">
                <ion-icon [name]="game.isFavorite ? 'heart' : 'heart-outline'"></ion-icon>
              </button>
            </div>
            <div class="item-info">
              <h3>{{ game.name }}</h3>
              <div class="item-meta">
                <span class="status-badge" [ngClass]="game.status">
                  {{ getStatusLabel(game.status) }}
                </span>
                <span class="item-platform" *ngIf="game.platform">
                  <ion-icon name="game-controller-outline"></ion-icon>
                  {{ game.platform }}
                </span>
              </div>
              <div class="item-genres">
                <span *ngFor="let g of game.genres?.slice(0, 2)">{{ g }}</span>
              </div>
              <div class="item-rating" *ngIf="game.userRating > 0">
                <ion-icon name="star" *ngFor="let s of getStars(game.userRating)"
                          [class.filled]="s <= game.userRating"
                          style="color: #f59e0b; font-size: 0.85rem;"></ion-icon>
              </div>
            </div>
            <button class="item-actions-btn" (click)="showActions($event, game)">
              <ion-icon name="ellipsis-vertical"></ion-icon>
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="filteredGames.length === 0 && !loading">
          <ion-icon name="library-outline"></ion-icon>
          <h3 *ngIf="currentFilter === 'all'">Tu biblioteca está vacía</h3>
          <h3 *ngIf="currentFilter !== 'all'">No hay juegos en esta categoría</h3>
          <p *ngIf="currentFilter === 'all'">Explora juegos y agrégalos a tu colección</p>
          <button class="btn-primary" (click)="goToExplore()" *ngIf="currentFilter === 'all'">
            Explorar juegos
          </button>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .page-container {
      padding: 0 var(--space-lg) var(--space-lg);
    }

    .library-segments {
      background: rgba(10, 10, 26, 0.4);
      backdrop-filter: blur(10px);
      padding: var(--space-sm) 0;
      margin-bottom: var(--space-md);
      border-bottom: 1px solid var(--glass-border);
      
      ion-segment {
        --background: rgba(255, 255, 255, 0.05);
        margin: 0 var(--space-lg);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-md);
        
        ion-segment-button {
          --color-checked: white;
          --indicator-color: var(--accent-primary);
          font-weight: 600;
          min-height: 44px;
        }
      }
    }

    .library-count {
      padding: var(--space-xs) 0 var(--space-md);
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    .library-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-sm);
    }

    .library-item {
      display: flex;
      align-items: center;
      gap: var(--space-md);
      padding: var(--space-sm) !important;
      cursor: pointer;
      position: relative;

      .item-image {
        position: relative;
        width: 90px;
        height: 120px;
        border-radius: var(--radius-md);
        overflow: hidden;
        flex-shrink: 0;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .fav-btn {
          position: absolute;
          top: 4px;
          right: 4px;
          background: rgba(0,0,0,0.5);
          border: none;
          border-radius: 50%;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all var(--transition-fast);

          ion-icon {
            font-size: 0.9rem;
            color: var(--text-secondary);
          }

          &.active ion-icon {
            color: #f43f5e;
          }
        }
      }

      .item-info {
        flex: 1;
        min-width: 0;

        h3 {
          font-size: 0.95rem;
          font-weight: 700;
          margin-bottom: var(--space-xs);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .item-meta {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          margin-bottom: var(--space-xs);

          .item-platform {
            display: flex;
            align-items: center;
            gap: 3px;
            font-size: 0.75rem;
            color: var(--text-muted);

            ion-icon { font-size: 0.8rem; }
          }
        }

        .item-genres {
          display: flex;
          gap: var(--space-xs);

          span {
            font-size: 0.7rem;
            color: var(--text-muted);
            background: rgba(255,255,255,0.05);
            padding: 1px 8px;
            border-radius: var(--radius-full);
          }
        }

        .item-rating {
          margin-top: var(--space-xs);
          display: flex;
          gap: 2px;
        }
      }

      .item-actions-btn {
        background: transparent;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: var(--space-sm);
        flex-shrink: 0;

        ion-icon { font-size: 1.2rem; }

        &:hover { color: var(--text-secondary); }
      }
    }

    .empty-state {
      .btn-primary {
        margin-top: var(--space-lg);
      }
    }
  `]
})
export class LibraryPage implements OnInit {
  allGames: GameLibrary[] = [];
  filteredGames: GameLibrary[] = [];
  currentFilter: LibraryFilter = 'all';
  searchTerm = '';
  loading = true;

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private route: ActivatedRoute,
    private actionSheetCtrl: ActionSheetController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    // Check for query param filter
    const statusParam = this.route.snapshot.queryParamMap.get('status');
    if (statusParam) {
      this.currentFilter = statusParam as LibraryFilter;
    }

    this.libraryService.getUserLibrary().subscribe(games => {
      this.allGames = games;
      this.applyFilters();
      this.loading = false;
    });
  }

  onFilterChange(event: any): void {
    this.currentFilter = event.detail.value;
    this.applyFilters();
  }

  onLibrarySearch(event: any): void {
    this.searchTerm = (event.detail.value || '').toLowerCase().trim();
    this.applyFilters();
  }

  applyFilters(): void {
    let games = [...this.allGames];

    // Status filter
    if (this.currentFilter === 'favorites') {
      games = games.filter(g => g.isFavorite);
    } else if (this.currentFilter !== 'all') {
      games = games.filter(g => g.status === this.currentFilter);
    }

    // Search filter
    if (this.searchTerm) {
      games = games.filter(g =>
        g.name.toLowerCase().includes(this.searchTerm) ||
        g.genres?.some(genre => genre.toLowerCase().includes(this.searchTerm)) ||
        g.platform?.toLowerCase().includes(this.searchTerm)
      );
    }

    this.filteredGames = games;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      backlog: 'Backlog',
      playing: 'Jugando',
      completed: 'Completado'
    };
    return labels[status] || status;
  }

  getStars(rating: number): number[] {
    return [1, 2, 3, 4, 5];
  }

  openDetail(game: GameLibrary): void {
    this.router.navigate(['/tabs/explore/game', game.rawgId]);
  }

  goToExplore(): void {
    this.router.navigate(['/tabs/explore']);
  }

  async toggleFav(event: Event, game: GameLibrary): Promise<void> {
    event.stopPropagation();
    if (!game.id) return;
    await this.libraryService.toggleFavorite(game.id, game.isFavorite);
  }

  async showActions(event: Event, game: GameLibrary): Promise<void> {
    event.stopPropagation();
    if (!game.id) return;

    const actionSheet = await this.actionSheetCtrl.create({
      header: game.name,
      buttons: [
        {
          text: 'Mover a Backlog',
          icon: 'time-outline',
          handler: () => this.libraryService.updateStatus(game.id!, 'backlog')
        },
        {
          text: 'Marcar como Jugando',
          icon: 'play-outline',
          handler: () => this.libraryService.updateStatus(game.id!, 'playing')
        },
        {
          text: 'Marcar como Completado',
          icon: 'checkmark-circle-outline',
          handler: () => this.libraryService.updateStatus(game.id!, 'completed')
        },
        {
          text: game.isFavorite ? 'Quitar de Favoritos' : 'Agregar a Favoritos',
          icon: game.isFavorite ? 'heart-dislike-outline' : 'heart-outline',
          handler: () => this.libraryService.toggleFavorite(game.id!, game.isFavorite)
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: async () => {
            await this.libraryService.removeGame(game.id!);
            const toast = await this.toastCtrl.create({
              message: `"${game.name}" eliminado`,
              duration: 2000,
              position: 'bottom',
              color: 'dark'
            });
            toast.present();
          }
        },
        { text: 'Cancelar', role: 'cancel', icon: 'close-outline' }
      ]
    });
    await actionSheet.present();
  }
}
