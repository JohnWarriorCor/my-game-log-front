import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { switchMap, of } from 'rxjs';
import { RawgService } from '../../core/services/rawg.service';
import { LibraryService } from '../../core/services/library.service';
import { RawgGame } from '../../shared/models/game.model';
import { GameLibrary, GameStatus } from '../../shared/models/library.model';

@Component({
  selector: 'app-game-detail',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/explore" text=""></ion-back-button>
        </ion-buttons>
        <ion-title>{{ game?.name || 'Cargando...' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="toggleFavorite()" *ngIf="libraryEntry">
            <ion-icon [name]="libraryEntry.isFavorite ? 'heart' : 'heart-outline'"
                      [style.color]="libraryEntry.isFavorite ? '#f43f5e' : ''"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content [fullscreen]="true">
      <!-- Loading -->
      <div class="loading-container" *ngIf="loading">
        <div class="spinner"></div>
        <p>Cargando detalles...</p>
      </div>

      <div *ngIf="game && !loading">
        <!-- Hero Image -->
        <div class="hero-section">
          <img [src]="game.background_image" [alt]="game.name" class="hero-image">
          <div class="hero-gradient"></div>
          <div class="hero-content">
            <h1>{{ game.name }}</h1>
            <div class="hero-meta">
              <span class="metacritic-pill" *ngIf="game.metacritic"
                    [class.high]="game.metacritic >= 80"
                    [class.mid]="game.metacritic >= 60 && game.metacritic < 80"
                    [class.low]="game.metacritic < 60">
                Metacritic {{ game.metacritic }}
              </span>
              <span class="rating-pill">
                <ion-icon name="star" style="color:#f59e0b"></ion-icon>
                {{ game.rating | number:'1.1-1' }}
              </span>
              <span class="release-pill" *ngIf="game.released">
                {{ game.released }}
              </span>
            </div>
          </div>
        </div>

        <div class="detail-content page-container">
          <!-- Action Buttons -->
          <div class="actions-row animate-fade-in-up">
            <button class="btn-primary add-btn" *ngIf="!libraryEntry" (click)="addToLibrary()">
              <ion-icon name="add-outline"></ion-icon>
              Agregar a Biblioteca
            </button>
            <div class="library-actions" *ngIf="libraryEntry">
              <ion-segment [value]="libraryEntry.status" (ionChange)="changeStatus($event)">
                <ion-segment-button value="backlog">
                  <ion-label>Backlog</ion-label>
                </ion-segment-button>
                <ion-segment-button value="playing">
                  <ion-label>Jugando</ion-label>
                </ion-segment-button>
                <ion-segment-button value="completed">
                  <ion-label>Completado</ion-label>
                </ion-segment-button>
              </ion-segment>
            </div>
          </div>

          <!-- Screenshots -->
          <div class="screenshots-section animate-fade-in-up animate-delay-2" *ngIf="screenshots.length > 0">
            <h3>Capturas</h3>
            <div class="screenshots-scroll">
              <img *ngFor="let ss of screenshots" [src]="ss.image"
                   loading="lazy" class="screenshot-img"
                   (click)="viewScreenshot(ss.image)">
            </div>
          </div>

          <!-- Info Cards -->
          <div class="info-grid animate-fade-in-up animate-delay-4">
            <div class="info-card glass-card-static">
              <div class="info-label">Géneros</div>
              <div class="info-chips">
                <ion-chip *ngFor="let g of game.genres">{{ g.name }}</ion-chip>
              </div>
            </div>
            <div class="info-card glass-card-static">
              <div class="info-label">Plataformas</div>
              <div class="info-chips">
                <ion-chip *ngFor="let p of game.parent_platforms">{{ p.platform.name }}</ion-chip>
              </div>
            </div>
            <div class="info-card glass-card-static" *ngIf="game.developers?.length">
              <div class="info-label">Desarrollador</div>
              <div class="info-value">{{ game.developers![0].name }}</div>
            </div>
            <div class="info-card glass-card-static" *ngIf="game.playtime">
              <div class="info-label">Tiempo promedio</div>
              <div class="info-value">{{ game.playtime }}h</div>
            </div>
          </div>

          <!-- Description -->
          <div class="description-section animate-fade-in-up animate-delay-6" *ngIf="game.description_raw">
            <h3>Descripción</h3>
            <p [class.expanded]="descriptionExpanded">{{ game.description_raw }}</p>
            <button class="btn-ghost" (click)="descriptionExpanded = !descriptionExpanded"
                    *ngIf="game.description_raw && game.description_raw.length > 300">
              {{ descriptionExpanded ? 'Ver menos' : 'Ver más' }}
            </button>
          </div>

          <!-- Tags -->
          <div class="tags-section animate-fade-in-up animate-delay-8" *ngIf="game.tags?.length">
            <h3>Tags</h3>
            <div class="tags-wrap">
              <span class="tag-chip" *ngFor="let tag of game.tags.slice(0, 12)">
                {{ tag.name }}
              </span>
            </div>
          </div>

          <!-- Remove from library -->
          <div class="remove-section" *ngIf="libraryEntry">
            <button class="btn-ghost remove-btn" (click)="removeFromLibrary()">
              <ion-icon name="trash-outline"></ion-icon>
              Eliminar de mi biblioteca
            </button>
          </div>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .hero-section {
      position: relative;
      height: 300px;
      overflow: hidden;

      .hero-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .hero-gradient {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to bottom,
          transparent 20%,
          rgba(10, 10, 26, 0.6) 60%,
          var(--bg-primary) 100%
        );
      }

      .hero-content {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: var(--space-lg);

        h1 {
          font-size: 1.6rem;
          font-weight: 800;
          margin-bottom: var(--space-sm);
          text-shadow: 0 2px 10px rgba(0,0,0,0.5);
        }

        .hero-meta {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-sm);

          span {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 0.8rem;
            font-weight: 600;
            padding: 4px 12px;
            border-radius: var(--radius-full);
            backdrop-filter: blur(10px);
          }

          .metacritic-pill {
            &.high { background: rgba(16,185,129,0.3); color: #34d399; }
            &.mid { background: rgba(245,158,11,0.3); color: #fbbf24; }
            &.low { background: rgba(244,63,94,0.3); color: #fb7185; }
          }

          .rating-pill {
            background: rgba(245,158,11,0.2);
            color: #fbbf24;
          }

          .release-pill {
            background: rgba(255,255,255,0.1);
            color: var(--text-secondary);
          }
        }
      }
    }

    .detail-content {
      margin-top: calc(-1 * var(--space-md));
    }

    .actions-row {
      margin-bottom: var(--space-xl);

      .add-btn {
        width: 100%;
        padding: 16px;
        font-size: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-sm);

        ion-icon { font-size: 1.3rem; }
      }
    }

    .library-actions {
      ion-segment {
        --background: var(--glass-bg);
      }
    }

    .screenshots-section {
      margin-bottom: var(--space-xl);

      h3 { margin-bottom: var(--space-md); }

      .screenshots-scroll {
        display: flex;
        gap: var(--space-sm);
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        &::-webkit-scrollbar { display: none; }
      }

      .screenshot-img {
        height: 160px;
        border-radius: var(--radius-md);
        flex-shrink: 0;
        cursor: pointer;
        transition: transform var(--transition-base);

        &:hover {
          transform: scale(1.03);
        }
      }
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-md);
      margin-bottom: var(--space-xl);

      .info-card {
        padding: var(--space-md) !important;

        .info-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: var(--space-sm);
        }

        .info-value {
          font-weight: 700;
          font-size: 1.1rem;
        }

        .info-chips {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-xs);

          ion-chip {
            --background: rgba(124, 58, 237, 0.15);
            --color: var(--accent-primary-light);
            font-size: 0.75rem;
            height: 28px;
          }
        }
      }
    }

    .description-section {
      margin-bottom: var(--space-xl);

      h3 { margin-bottom: var(--space-md); }

      p {
        color: var(--text-secondary);
        line-height: 1.7;
        font-size: 0.9rem;
        max-height: 150px;
        overflow: hidden;
        transition: max-height var(--transition-slow);

        &.expanded {
          max-height: 2000px;
        }
      }

      .btn-ghost {
        margin-top: var(--space-sm);
        padding: var(--space-xs) var(--space-md);
        font-size: 0.85rem;
      }
    }

    .tags-section {
      margin-bottom: var(--space-xl);

      h3 { margin-bottom: var(--space-md); }

      .tags-wrap {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-xs);

        .tag-chip {
          font-size: 0.75rem;
          color: var(--text-muted);
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
          padding: 4px 12px;
          border-radius: var(--radius-full);
        }
      }
    }

    .remove-section {
      padding: var(--space-xl) 0;
      text-align: center;

      .remove-btn {
        color: var(--accent-tertiary);
        border-color: rgba(244, 63, 94, 0.2);

        &:hover {
          background: rgba(244, 63, 94, 0.1);
          color: #fb7185;
        }
      }
    }
  `]
})
export class GameDetailPage implements OnInit {
  game: RawgGame | null = null;
  libraryEntry: GameLibrary | null = null;
  screenshots: { id: number; image: string }[] = [];
  loading = true;
  descriptionExpanded = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private rawgService: RawgService,
    private libraryService: LibraryService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/tabs/explore']);
      return;
    }

    this.rawgService.getGameById(id).subscribe(game => {
      this.game = game;
      this.loading = false;
    });

    this.rawgService.getGameScreenshots(id).subscribe(res => {
      this.screenshots = res.results.slice(0, 8);
    });

    this.libraryService.getLibraryEntry(id).subscribe(entry => {
      this.libraryEntry = entry;
    });
  }

  async addToLibrary(): Promise<void> {
    if (!this.game) return;
    try {
      await this.libraryService.addGame(this.game, 'backlog');
      this.showToast('Juego agregado a tu biblioteca 🎮');
    } catch (err: any) {
      if (err.message === 'Game already in library') {
        this.showToast('Este juego ya está en tu biblioteca');
      } else {
        this.showToast('Error al agregar el juego');
      }
    }
  }

  async changeStatus(event: any): Promise<void> {
    if (!this.libraryEntry?.id) return;
    const status = event.detail.value as GameStatus;
    await this.libraryService.updateStatus(this.libraryEntry.id, status);
    this.showToast('Estado actualizado ✅');
  }

  async toggleFavorite(): Promise<void> {
    if (!this.libraryEntry?.id) return;
    await this.libraryService.toggleFavorite(this.libraryEntry.id, this.libraryEntry.isFavorite);
    this.showToast(this.libraryEntry.isFavorite ? 'Eliminado de favoritos' : 'Agregado a favoritos ❤️');
  }

  async removeFromLibrary(): Promise<void> {
    if (!this.libraryEntry?.id) return;

    const alert = await this.alertCtrl.create({
      header: 'Eliminar juego',
      message: `¿Seguro que quieres eliminar "${this.game?.name}" de tu biblioteca?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.libraryService.removeGame(this.libraryEntry!.id!);
            this.libraryEntry = null;
            this.showToast('Juego eliminado de tu biblioteca');
          }
        }
      ]
    });
    await alert.present();
  }

  viewScreenshot(url: string): void {
    window.open(url, '_blank');
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      position: 'bottom',
      cssClass: 'custom-toast',
      color: 'dark'
    });
    await toast.present();
  }
}
