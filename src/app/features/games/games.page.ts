import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { IonInfiniteScroll } from '@ionic/angular';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { RawgService } from '../../core/services/rawg.service';
import { RawgGame, Genre } from '../../shared/models/game.model';

@Component({
  selector: 'app-games',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Explorar</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar
          placeholder="Buscar juegos..."
          [debounce]="400"
          (ionInput)="onSearch($event)"
          (ionClear)="clearSearch()">
        </ion-searchbar>
      </ion-toolbar>
    </ion-header>

    <ion-content [fullscreen]="true">
      <div class="page-container">

        <!-- Search Results Header -->
        <div *ngIf="isSearching" class="section-header animate-fade-in-up">
          <h2>Resultados para "{{ searchQuery }}"</h2>
          <span class="results-count" *ngIf="totalResults > 0">{{ totalResults }} resultados</span>
          <span class="see-all" (click)="clearSearch()">Limpiar</span>
        </div>

        <!-- Genre Chips (solo cuando no hay búsqueda) -->
        <div class="genre-chips-container" *ngIf="!isSearching">
          <div class="section-header">
            <h2>Categorías</h2>
          </div>
          <div class="genre-chips">
            <ion-chip
              *ngFor="let genre of genres"
              [class.active]="selectedGenre?.id === genre.id"
              (click)="selectGenre(genre)">
              {{ genre.name }}
            </ion-chip>
          </div>
        </div>

        <!-- Default Title -->
        <div *ngIf="!isSearching && !selectedGenre" class="section-header animate-fade-in-up">
          <h2>Juegos Populares</h2>
        </div>

        <!-- Genre Title -->
        <div *ngIf="!isSearching && selectedGenre" class="section-header animate-fade-in-up">
          <h2>{{ selectedGenre.name }}</h2>
          <span class="see-all" (click)="clearGenre()">Limpiar filtro</span>
        </div>

        <!-- Loading Skeleton -->
        <div class="games-grid" *ngIf="loading && games.length === 0">
          <div class="skeleton-card" *ngFor="let i of [1,2,3,4,5,6,7,8]">
            <ion-skeleton-text [animated]="true" style="width:100%;height:200px;border-radius:var(--radius-md)"></ion-skeleton-text>
            <ion-skeleton-text [animated]="true" style="width:80%;height:16px;margin-top:8px"></ion-skeleton-text>
            <ion-skeleton-text [animated]="true" style="width:50%;height:14px;margin-top:4px"></ion-skeleton-text>
          </div>
        </div>

        <!-- Games Grid -->
        <div class="games-grid" *ngIf="games.length > 0">
          <div class="game-card glass-card animate-fade-in-up"
               *ngFor="let game of games; let i = index"
               [class]="'animate-delay-' + ((i % 8) + 1)"
               (click)="openDetail(game)">
            <div class="card-image-wrapper">
              <img [src]="game.background_image" [alt]="game.name"
                   loading="lazy" onerror="this.src='assets/placeholder.jpg'">
              <div class="card-badges">
                <span class="metacritic-badge" *ngIf="game.metacritic"
                      [class.high]="game.metacritic >= 80"
                      [class.mid]="game.metacritic >= 60 && game.metacritic < 80"
                      [class.low]="game.metacritic < 60">
                  {{ game.metacritic }}
                </span>
              </div>
              <div class="card-hover-overlay">
                <ion-icon name="information-circle-outline"></ion-icon>
                <span>Ver detalle</span>
              </div>
            </div>
            <div class="card-body">
              <h3 class="card-title">{{ game.name }}</h3>
              <div class="card-meta">
                <span class="card-platforms">
                  <ion-icon *ngFor="let p of getPlatformIcons(game)" [name]="p"></ion-icon>
                </span>
                <span class="card-rating">
                  <ion-icon name="star" style="color:#f59e0b"></ion-icon>
                  {{ game.rating | number:'1.1-1' }}
                </span>
              </div>
              <div class="card-genres">
                <span *ngFor="let genre of game.genres?.slice(0,2)">{{ genre.name }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="!loading && games.length === 0">
          <ion-icon name="search-outline"></ion-icon>
          <h3>Sin resultados</h3>
          <p *ngIf="isSearching">No encontramos juegos para "{{ searchQuery }}".</p>
          <p *ngIf="!isSearching">No se pudieron cargar los juegos populares.</p>
          <button class="btn-primary" (click)="clearSearch()" *ngIf="isSearching">
            Limpiar búsqueda
          </button>
        </div>

        <!-- Infinite Scroll -->
        <ion-infinite-scroll (ionInfinite)="loadMore($event)" [disabled]="!hasMore || loading">
          <ion-infinite-scroll-content
            loadingSpinner="crescent"
            loadingText="Cargando más juegos...">
          </ion-infinite-scroll-content>
        </ion-infinite-scroll>
      </div>
    </ion-content>
  `,
  styles: [`
    .genre-chips-container {
      margin-bottom: var(--space-md);
      
      .genre-chips {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        gap: var(--space-sm);
        padding: 4px 0 var(--space-sm);
        margin: 0 -4px;
        -webkit-overflow-scrolling: touch;

        &::-webkit-scrollbar { display: none; }
        
        ion-chip {
          flex-shrink: 0;
          margin: 0;
        }
      }
    }

    .results-section {
      .results-count {
        color: var(--text-muted);
        font-size: 0.85rem;
      }
    }

    .game-card {
      cursor: pointer;
      border-radius: var(--radius-lg);
      overflow: hidden;
      background: var(--bg-card);
      border: 1px solid var(--glass-border);
      transition: all var(--transition-base);

      &:hover {
        transform: translateY(-6px);
        border-color: rgba(255,255,255,0.15);
        box-shadow: 0 12px 40px rgba(0,0,0,0.4);

        .card-hover-overlay {
          opacity: 1;
        }

        .card-image-wrapper img {
          transform: scale(1.05);
        }
      }

      .card-image-wrapper {
        position: relative;
        aspect-ratio: 16/10;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform var(--transition-slow);
        }

        .card-badges {
          position: absolute;
          top: var(--space-sm);
          right: var(--space-sm);
          display: flex;
          gap: var(--space-xs);
        }

        .metacritic-badge {
          font-size: 0.75rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: var(--radius-sm);
          backdrop-filter: blur(10px);

          &.high { background: rgba(16, 185, 129, 0.9); color: white; }
          &.mid { background: rgba(245, 158, 11, 0.9); color: white; }
          &.low { background: rgba(244, 63, 94, 0.9); color: white; }
        }

        .card-hover-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.6);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-sm);
          opacity: 0;
          transition: opacity var(--transition-base);

          ion-icon {
            font-size: 2.5rem;
            color: white;
          }

          span {
            color: white;
            font-weight: 600;
            font-size: 0.9rem;
          }
        }
      }

      .card-body {
        padding: var(--space-sm) var(--space-md) var(--space-md);

        .card-title {
          font-size: 0.95rem;
          font-weight: 700;
          margin-bottom: var(--space-xs);
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .card-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-xs);

          .card-platforms {
            display: flex;
            gap: 4px;

            ion-icon {
              font-size: 0.85rem;
              color: var(--text-muted);
            }
          }

          .card-rating {
            display: flex;
            align-items: center;
            gap: 3px;
            font-size: 0.8rem;
            font-weight: 600;
            color: var(--text-secondary);
          }
        }

        .card-genres {
          display: flex;
          gap: var(--space-xs);

          span {
            font-size: 0.7rem;
            color: var(--text-muted);
            background: rgba(255,255,255,0.05);
            padding: 2px 8px;
            border-radius: var(--radius-full);
          }
        }
      }
    }

    .skeleton-card {
      padding: var(--space-sm);
    }
  `]
})
export class GamesPage implements OnInit {
  games: RawgGame[] = [];
  genres: Genre[] = [];
  selectedGenre: Genre | null = null;
  searchQuery = '';
  isSearching = false;
  loading = false;
  currentPage = 1;
  totalResults = 0;
  hasMore = true;

  private searchSubject = new Subject<string>();

  constructor(
    private rawgService: RawgService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadGenres();
    this.loadPopular();
  }

  loadGenres(): void {
    this.rawgService.getGenres().subscribe(genres => {
      this.genres = genres;
    });
  }

  loadPopular(): void {
    console.log('Cargando juegos populares...');
    this.loading = true;
    this.rawgService.getPopularGames(this.currentPage, 20).subscribe({
      next: (res) => {
        console.log('Juegos populares recibidos:', res.results.length);
        this.games = this.currentPage === 1 ? res.results : [...this.games, ...res.results];
        this.hasMore = !!res.next;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando juegos populares:', err);
        this.loading = false;
        this.games = [];
      }
    });
  }

  onSearch(event: any): void {
    const query = event.detail.value?.trim() || '';
    console.log('Buscando:', query);
    
    this.searchQuery = query;
    this.currentPage = 1;
    this.games = [];
    this.hasMore = true;

    if (query.length >= 2) {
      this.isSearching = true;
      this.performSearch(query, 1);
    } else {
      this.isSearching = false;
      this.loadPopular();
    }
  }

  clearSearch(): void {
    console.log('Limpiando búsqueda');
    this.searchQuery = '';
    this.isSearching = false;
    this.currentPage = 1;
    this.games = [];
    this.hasMore = true;
    this.loadPopular();
  }

  performSearch(query: string, page: number): void {
    console.log('Ejecutando búsqueda en RAWG:', query, 'Página:', page);
    this.loading = true;
    this.rawgService.searchGames(query, page).subscribe({
      next: (res) => {
        console.log('Resultados de búsqueda recibidos:', res.count);
        this.games = page === 1 ? res.results : [...this.games, ...res.results];
        this.totalResults = res.count;
        this.hasMore = !!res.next;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error en búsqueda RAWG:', err);
        this.loading = false;
        this.games = [];
      }
    });
  }

  selectGenre(genre: Genre): void {
    if (this.selectedGenre?.id === genre.id) {
      this.clearGenre();
      return;
    }
    this.selectedGenre = genre;
    this.isSearching = false;
    this.currentPage = 1;
    this.games = [];
    this.hasMore = true;
    this.loadByGenre();
  }

  clearGenre(): void {
    this.selectedGenre = null;
    this.currentPage = 1;
    this.games = [];
    this.hasMore = true;
    this.loadPopular();
  }

  loadByGenre(): void {
    if (!this.selectedGenre) return;
    this.loading = true;
    this.rawgService.getGamesByGenre(this.selectedGenre.slug, this.currentPage).subscribe(res => {
      this.games = this.currentPage === 1 ? res.results : [...this.games, ...res.results];
      this.hasMore = !!res.next;
      this.loading = false;
    });
  }

  loadMore(event: any): void {
    this.currentPage++;
    if (this.isSearching) {
      this.rawgService.searchGames(this.searchQuery, this.currentPage).subscribe(res => {
        this.games = [...this.games, ...res.results];
        this.hasMore = !!res.next;
        event.target.complete();
      });
    } else if (this.selectedGenre) {
      this.rawgService.getGamesByGenre(this.selectedGenre.slug, this.currentPage).subscribe(res => {
        this.games = [...this.games, ...res.results];
        this.hasMore = !!res.next;
        event.target.complete();
      });
    } else {
      this.rawgService.getPopularGames(this.currentPage).subscribe(res => {
        this.games = [...this.games, ...res.results];
        this.hasMore = !!res.next;
        event.target.complete();
      });
    }
  }

  openDetail(game: RawgGame): void {
    this.router.navigate(['/tabs/explore/game', game.id]);
  }

  getPlatformIcons(game: RawgGame): string[] {
    const icons: string[] = [];
    const platforms = game.parent_platforms?.map(p => p.platform.slug) || [];

    if (platforms.some(p => p === 'pc')) icons.push('desktop-outline');
    if (platforms.some(p => p === 'playstation')) icons.push('logo-playstation');
    if (platforms.some(p => p === 'xbox')) icons.push('logo-xbox');
    if (platforms.some(p => p === 'nintendo')) icons.push('game-controller-outline');
    if (platforms.some(p => p === 'mac' || p === 'ios')) icons.push('logo-apple');
    if (platforms.some(p => p === 'android')) icons.push('logo-android');

    return icons.slice(0, 4);
  }
}
