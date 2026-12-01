import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

export interface Coordenadas {
  latitud: number;
  longitud: number;
  precision: number;
}

@Injectable({ providedIn: 'root' })
export class UbicacionService {
  async obtener(): Promise<Coordenadas> {
    if (Capacitor.isNativePlatform()) {
      let permisos = await Geolocation.checkPermissions();
      if (permisos.location !== 'granted') {
        permisos = await Geolocation.requestPermissions({ permissions: ['location'] });
      }
      if (permisos.location !== 'granted') {
        throw new Error('La app no tiene permiso para usar la ubicación.');
      }
    }

    const posicion = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
    });

    return {
      latitud: Number(posicion.coords.latitude.toFixed(7)),
      longitud: Number(posicion.coords.longitude.toFixed(7)),
      precision: Math.round(posicion.coords.accuracy),
    };
  }

  mapa(latitud: number, longitud: number): string {
    return `https://www.openstreetmap.org/?mlat=${latitud}&mlon=${longitud}#map=17/${latitud}/${longitud}`;
  }
}
