import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api.config';

export type TipoMovimiento = 'Entrada' | 'Salida' | 'Ajuste';

@Injectable({ providedIn: 'root' })
export class MovimientosService {
  private http = inject(HttpClient);

  async registrar(
    productoId: number,
    tipo: TipoMovimiento,
    cantidad: number,
    motivo: string,
  ): Promise<void> {
    await firstValueFrom(
      this.http.post(`${API_URL}/movimientos`, {
        producto_id: productoId,
        tipo,
        cantidad,
        motivo: motivo.trim(),
      }),
    );
  }
}