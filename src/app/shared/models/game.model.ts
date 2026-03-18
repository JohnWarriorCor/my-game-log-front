export interface RawgGame {
  id: number;
  slug: string;
  name: string;
  released: string;
  background_image: string;
  rating: number;
  rating_top: number;
  ratings_count: number;
  metacritic: number | null;
  playtime: number;
  description_raw?: string;
  genres: Genre[];
  parent_platforms: { platform: Platform }[];
  platforms: { platform: Platform; released_at: string; requirements_en: any }[];
  stores: { store: Store }[];
  tags: Tag[];
  short_screenshots?: GameScreenshot[];
  developers?: Developer[];
  publishers?: Publisher[];
  esrb_rating?: EsrbRating | null;
}

export interface RawgSearchResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: RawgGame[];
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
  image_background?: string;
  games_count?: number;
}

export interface Platform {
  id: number;
  name: string;
  slug: string;
  image_background?: string;
}

export interface Store {
  id: number;
  name: string;
  slug: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface GameScreenshot {
  id: number;
  image: string;
}

export interface Developer {
  id: number;
  name: string;
  slug: string;
}

export interface Publisher {
  id: number;
  name: string;
  slug: string;
}

export interface EsrbRating {
  id: number;
  name: string;
  slug: string;
}

export interface GenreListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Genre[];
}

export interface PlatformListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Platform[];
}
