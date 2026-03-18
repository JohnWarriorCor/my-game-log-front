import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, of, tap, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  RawgGame,
  RawgSearchResponse,
  Genre,
  GenreListResponse,
  PlatformListResponse
} from '../../shared/models/game.model';

@Injectable({ providedIn: 'root' })
export class RawgService {
  private baseUrl = environment.rawgBaseUrl;
  private apiKey = environment.rawgApiKey;

  // Simple cache
  private genresCache$ = new BehaviorSubject<Genre[]>([]);
  private popularCache = new Map<number, RawgSearchResponse>();

  constructor(private http: HttpClient) {}

  searchGames(query: string, page: number = 1, pageSize: number = 20): Observable<RawgSearchResponse> {
    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('search', query)
      .set('page', page.toString())
      .set('page_size', pageSize.toString())
      .set('search_precise', 'true');

    return this.http.get<RawgSearchResponse>(`${this.baseUrl}/games`, { params });
  }

  /**
   * Nuevo método para obtener solo títulos por nombre (ideal para sugerencias)
   */
  getTitlesByName(query: string): Observable<string[]> {
    if (!query || query.length < 2) return of([]);
    
    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('search', query)
      .set('page_size', '10');

    return this.http.get<RawgSearchResponse>(`${this.baseUrl}/games`, { params }).pipe(
      map(res => res.results.map(g => g.name))
    );
  }

  getGameById(id: number): Observable<RawgGame> {
    const params = new HttpParams().set('key', this.apiKey);
    return this.http.get<RawgGame>(`${this.baseUrl}/games/${id}`, { params });
  }

  getPopularGames(page: number = 1, pageSize: number = 20): Observable<RawgSearchResponse> {
    if (this.popularCache.has(page)) {
      return of(this.popularCache.get(page)!);
    }

    const currentYear = new Date().getFullYear();
    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('ordering', '-rating')
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    return this.http.get<RawgSearchResponse>(`${this.baseUrl}/games`, { params }).pipe(
      tap(res => this.popularCache.set(page, res))
    );
  }

  getNewReleases(page: number = 1, pageSize: number = 20): Observable<RawgSearchResponse> {
    const today = new Date();
    const threeMonthsAgo = new Date(today);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('ordering', '-released')
      .set('page', page.toString())
      .set('page_size', pageSize.toString())
      .set('dates', `${this.formatDate(threeMonthsAgo)},${this.formatDate(today)}`);

    return this.http.get<RawgSearchResponse>(`${this.baseUrl}/games`, { params });
  }

  getUpcoming(page: number = 1, pageSize: number = 20): Observable<RawgSearchResponse> {
    const today = new Date();
    const sixMonthsLater = new Date(today);
    sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);

    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('ordering', '-added')
      .set('page', page.toString())
      .set('page_size', pageSize.toString())
      .set('dates', `${this.formatDate(today)},${this.formatDate(sixMonthsLater)}`);

    return this.http.get<RawgSearchResponse>(`${this.baseUrl}/games`, { params });
  }

  getGamesByGenre(genreSlug: string, page: number = 1, pageSize: number = 20): Observable<RawgSearchResponse> {
    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('genres', genreSlug)
      .set('ordering', '-rating')
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    return this.http.get<RawgSearchResponse>(`${this.baseUrl}/games`, { params });
  }

  getGamesByPlatform(platformId: number, page: number = 1, pageSize: number = 20): Observable<RawgSearchResponse> {
    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('platforms', platformId.toString())
      .set('ordering', '-rating')
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    return this.http.get<RawgSearchResponse>(`${this.baseUrl}/games`, { params });
  }

  getGenres(): Observable<Genre[]> {
    if (this.genresCache$.value.length > 0) {
      return this.genresCache$.asObservable();
    }

    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('page_size', '40');

    return this.http.get<GenreListResponse>(`${this.baseUrl}/genres`, { params }).pipe(
      tap(res => this.genresCache$.next(res.results)),
      map(res => res.results)
    );
  }

  getPlatforms(): Observable<PlatformListResponse> {
    const params = new HttpParams()
      .set('key', this.apiKey)
      .set('page_size', '50');

    return this.http.get<PlatformListResponse>(`${this.baseUrl}/platforms/lists/parents`, { params });
  }

  getGameScreenshots(gameId: number): Observable<{ results: { id: number; image: string }[] }> {
    const params = new HttpParams().set('key', this.apiKey);
    return this.http.get<{ results: { id: number; image: string }[] }>(
      `${this.baseUrl}/games/${gameId}/screenshots`, { params }
    );
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
