import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import { API_URL } from './api.config';
import { Cotizacion, ItemCarrito, MetodoPago, VentaCreada } from './modelos';

@Injectable({ providedIn: 'root' })
export class VentasService {
  private http = inject(HttpClient);

  private cuerpo(items: ItemCarrito[], metodo: MetodoPago, observaciones = '', clienteId: number | null = null) {
    const nota = observaciones.trim();
    return {
      metodo_pago: metodo,
      ...(clienteId ? { cliente_id: clienteId } : {}),
      ...(nota ? { observaciones: nota } : {}),
      detalle: items.map((i) => ({ producto_id: i.producto.id, cantidad: i.cantidad })),
    };
  }

  cotizar(items: ItemCarrito[], metodo: MetodoPago): Promise<Cotizacion> {
    return firstValueFrom(
      this.http
        .post<{ data: Cotizacion }>(`${API_URL}/ventas/cotizar`, this.cuerpo(items, metodo))
        .pipe(map((r) => r.data)),
    );
  }

  registrar(items: ItemCarrito[], metodo: MetodoPago, observaciones = '', clienteId: number | null = null): Promise<VentaCreada> {
    return firstValueFrom(
      this.http
        .post<{ data: VentaCreada }>(`${API_URL}/ventas`, this.cuerpo(items, metodo, observaciones, clienteId))
        .pipe(map((r) => r.data)),
    );
  }
}