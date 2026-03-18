export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  createdAt: Date;
  favoriteGenres?: string[];
  totalGames?: number;
  gamesCompleted?: number;
}
