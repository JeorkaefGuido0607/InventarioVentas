import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Dashboard, FiltrosReporte } from '../models/interfaces';

export type NombreReporte =
  | 'ventas-periodo'
  | 'productos-mas-vendidos'
  | 'ventas-categoria'
  | 'ventas-vendedor'
  | 'ventas-metodo-pago'
  | 'inventario';

@Service()
export class ReporteService {

  private readonly http = inject(HttpClient);
  private readonly API_URL = environment.servidor + '/reportes';

  public dashboard() {
    return this.http.get<Dashboard>(`${this.API_URL}/dashboard`);
  }

  public generar<T>(reporte: NombreReporte, filtros: FiltrosReporte = {}) {
    return this.http.get<T>(`${this.API_URL}/${reporte}`, { params: this.limpiar(filtros) });
  }

  // Pide el CSV con el token (lo agrega el interceptor) y lo descarga en el navegador
  public descargarCsv(reporte: NombreReporte, filtros: FiltrosReporte = {}) {
    return this.http.get(`${this.API_URL}/${reporte}`, {
      params: { ...this.limpiar(filtros), formato: 'csv' },
      observe: 'response',
      responseType: 'blob'
    }).pipe(
      map(respuesta => {
        const cabecera = respuesta.headers.get('Content-Disposition') ?? '';
        const nombre = /filename="([^"]+)"/.exec(cabecera)?.[1] ?? `reporte-${reporte}.csv`;
        const url = URL.createObjectURL(respuesta.body as Blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = nombre;
        enlace.click();
        URL.revokeObjectURL(url);
        return nombre;
      })
    );
  }

  private limpiar(filtros: FiltrosReporte): Record<string, string | number> {
    const params: Record<string, string | number> = {};
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        params[clave] = valor as string | number;
      }
    }
    return params;
  }
}
