import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { Observable, of, switchMap, map, combineLatest, BehaviorSubject } from 'rxjs';
import { GameLibrary, GameStatus } from '../../shared/models/library.model';
import { RawgGame } from '../../shared/models/game.model';

export interface LibraryStats {
  total: number;
  backlog: number;
  playing: number;
  completed: number;
  favorites: number;
}

@Injectable({ providedIn: 'root' })
export class LibraryService {
  private libraryCollection = 'gameLibrary';

  constructor(
    private firestore: AngularFirestore,
    private afAuth: AngularFireAuth
  ) {}

  getUserLibrary(): Observable<GameLibrary[]> {
    return this.afAuth.authState.pipe(
      switchMap(user => {
        if (!user) return of([]);
        return this.firestore
          .collection<GameLibrary>(this.libraryCollection, ref =>
            ref.where('userId', '==', user.uid).orderBy('addedAt', 'desc')
          )
          .valueChanges({ idField: 'id' });
      })
    );
  }

  getGamesByStatus(status: GameStatus): Observable<GameLibrary[]> {
    return this.afAuth.authState.pipe(
      switchMap(user => {
        if (!user) return of([]);
        return this.firestore
          .collection<GameLibrary>(this.libraryCollection, ref =>
            ref.where('userId', '==', user.uid)
               .where('status', '==', status)
               .orderBy('updatedAt', 'desc')
          )
          .valueChanges({ idField: 'id' });
      })
    );
  }

  getFavorites(): Observable<GameLibrary[]> {
    return this.afAuth.authState.pipe(
      switchMap(user => {
        if (!user) return of([]);
        return this.firestore
          .collection<GameLibrary>(this.libraryCollection, ref =>
            ref.where('userId', '==', user.uid)
               .where('isFavorite', '==', true)
               .orderBy('updatedAt', 'desc')
          )
          .valueChanges({ idField: 'id' });
      })
    );
  }

  getStats(): Observable<LibraryStats> {
    return this.getUserLibrary().pipe(
      map(games => ({
        total: games.length,
        backlog: games.filter(g => g.status === 'backlog').length,
        playing: games.filter(g => g.status === 'playing').length,
        completed: games.filter(g => g.status === 'completed').length,
        favorites: games.filter(g => g.isFavorite).length
      }))
    );
  }

  async addGame(game: RawgGame, status: GameStatus = 'backlog', platform: string = ''): Promise<void> {
    const user = await this.afAuth.currentUser;
    if (!user) throw new Error('User not authenticated');

    const existingQuery = await this.firestore
      .collection(this.libraryCollection, ref =>
        ref.where('userId', '==', user.uid).where('rawgId', '==', game.id)
      )
      .get()
      .toPromise();

    if (existingQuery && !existingQuery.empty) {
      throw new Error('Game already in library');
    }

    const libraryEntry: GameLibrary = {
      userId: user.uid,
      rawgId: game.id,
      name: game.name,
      backgroundImage: game.background_image || '',
      status,
      isFavorite: false,
      platform: platform || (game.parent_platforms?.[0]?.platform?.name || 'PC'),
      userRating: 0,
      genres: game.genres?.map(g => g.name) || [],
      addedAt: new Date(),
      updatedAt: new Date(),
      playtime: game.playtime || 0,
      metacritic: game.metacritic
    };

    await this.firestore.collection(this.libraryCollection).add(libraryEntry);
  }

  async updateStatus(gameId: string, status: GameStatus): Promise<void> {
    await this.firestore.doc(`${this.libraryCollection}/${gameId}`).update({
      status,
      updatedAt: new Date()
    });
  }

  async toggleFavorite(gameId: string, currentValue: boolean): Promise<void> {
    await this.firestore.doc(`${this.libraryCollection}/${gameId}`).update({
      isFavorite: !currentValue,
      updatedAt: new Date()
    });
  }

  async updateRating(gameId: string, rating: number): Promise<void> {
    await this.firestore.doc(`${this.libraryCollection}/${gameId}`).update({
      userRating: rating,
      updatedAt: new Date()
    });
  }

  async removeGame(gameId: string): Promise<void> {
    await this.firestore.doc(`${this.libraryCollection}/${gameId}`).delete();
  }

  isGameInLibrary(rawgId: number): Observable<boolean> {
    return this.afAuth.authState.pipe(
      switchMap(user => {
        if (!user) return of(false);
        return this.firestore
          .collection(this.libraryCollection, ref =>
            ref.where('userId', '==', user.uid).where('rawgId', '==', rawgId)
          )
          .valueChanges()
          .pipe(map(games => games.length > 0));
      })
    );
  }

  getLibraryEntry(rawgId: number): Observable<GameLibrary | null> {
    return this.afAuth.authState.pipe(
      switchMap(user => {
        if (!user) return of(null);
        return this.firestore
          .collection<GameLibrary>(this.libraryCollection, ref =>
            ref.where('userId', '==', user.uid).where('rawgId', '==', rawgId)
          )
          .valueChanges({ idField: 'id' })
          .pipe(map(games => games.length > 0 ? games[0] : null));
      })
    );
  }
}
