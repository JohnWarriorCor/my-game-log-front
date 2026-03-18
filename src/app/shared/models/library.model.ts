export type GameStatus = 'backlog' | 'playing' | 'completed';

export interface GameLibrary {
  id?: string;
  userId: string;
  rawgId: number;
  name: string;
  backgroundImage: string;
  status: GameStatus;
  isFavorite: boolean;
  platform: string;
  userRating: number;
  genres: string[];
  addedAt: Date;
  updatedAt: Date;
  playtime?: number;
  metacritic?: number | null;
  notes?: string;
}
