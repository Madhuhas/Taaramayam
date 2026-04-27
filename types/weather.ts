export interface HourlyWeather {
  time: string[];
  cloudcover: number[];
  visibility: number[];
  relativehumidity_2m: number[];
  windspeed_10m: number[];
  precipitation_probability: number[];
  temperature_2m: number[];
}

export interface WeatherData {
  hourly: HourlyWeather;
  timezone: string;
  latitude: number;
  longitude: number;
}

export interface WeatherSnapshot {
  cloudcover: number;
  visibility: number;
  humidity: number;
  windspeed: number;
  precipitationProbability: number;
  temperature: number;
  hour: number;
}
