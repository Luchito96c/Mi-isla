import albumCoverLofi from '../assets/images/album_cover_lofi_1797900886869.jpg';
import albumCoverRain from '../assets/images/album_cover_rain_1797901265966.jpg';
import albumCoverLights from '../assets/images/album_cover_lights_1797901266866.jpg';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  duration: number;
  cover: string;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'cafe-tarde',
    title: 'Café de la tarde',
    artist: 'Estudio Nocturno · Lo-Fi',
    duration: 225,
    cover: albumCoverLofi,
  },
  {
    id: 'lluvia-cristal',
    title: 'Lluvia en cristal',
    artist: 'Norte Suave · Instrumental',
    duration: 204,
    cover: albumCoverRain,
  },
  {
    id: 'luces-siete',
    title: 'Luces de las 7',
    artist: 'Tierra Cálida · Chill',
    duration: 248,
    cover: albumCoverLights,
  },
];
