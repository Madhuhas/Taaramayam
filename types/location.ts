export interface Coordinates {
  lat: number;
  lon: number;
}

export interface LocationState {
  coords: Coordinates | null;
  name: string;
  loading: boolean;
  error: string | null;
}
