import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import { API_URL } from './api.config';
import { Cotizacion, ItemCarrito, MetodoPago, VentaCreada } from './modelos';

@Injectable({ providedIn: 'root' })
export class VentasService {
  private http = inject(HttpClient);

  // Solo se envía el id y la cantidad: el precio lo calcula el servidor
  // clienteId null = venta de contado
  private cuerpo(items: ItemCarrito[], metodo: MetodoPago, observaciones = '', clienteId: number | null = null) {
    const nota = observaciones.trim();
    return {
      metodo_pago: metodo,
      ...(clienteId ? { cliente_id: clienteId } : {}),
      ...(nota ? { observaciones: nota } : {}),
      detalle: items.map((i) => ({ producto_id: i.producto.id, cantidad: i.cantidad })),
    };
  }

  // Calcula subtotal, IVA y total sin guardar la venta
  cotizar(items: ItemCarrito[], metodo: MetodoPago): Promise<Cotizacion> {
    return firstValueFrom(
      this.http
        .post<{ data: Cotizacion }>(`${API_URL}/ventas/cotizar`, this.cuerpo(items, metodo))
        .pipe(map((r) => r.data)),
    );
  }

  // Guarda la venta y descuenta el stock
  registrar(items: ItemCarrito[], metodo: MetodoPago, observaciones = '', clienteId: number | null = null): Promise<VentaCreada> {
    return firstValueFrom(
      this.http
        .post<{ data: VentaCreada }>(`${API_URL}/ventas`, this.cuerpo(items, metodo, observaciones, clienteId))
        .pipe(map((r) => r.data)),
    );
  }
}