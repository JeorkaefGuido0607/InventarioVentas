import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Cotizacion, MetodoPago, NuevaVenta, Venta, VentasResponse } from '../models/interfaces';

export interface FiltrosVenta {
  desde?: string;
  hasta?: string;
  estado?: 'Completada' | 'Anulada';
  metodo_pago?: MetodoPago;
  cliente?: string;
}

@Service()
export class VentaService {

  private readonly http = inject(HttpClient);
  private readonly API_URL = environment.servidor + '/ventas';

  public listar(offset = 0, limit = 10, filtros: FiltrosVenta = {}) {
    return this.http.get<VentasResponse>(
      `${this.API_URL}/filter/${offset}/${limit}`,
      { params: { ...filtros } }
    );
  }

  public obtener(id: number) {
    return this.http.get<{ data: Venta }>(`${this.API_URL}/${id}`);
  }

  public cotizar(venta: NuevaVenta) {
    return this.http.post<{ data: Cotizacion }>(`${this.API_URL}/cotizar`, venta);
  }

  public registrar(venta: NuevaVenta) {
    return this.http.post<{ data: Venta }>(this.API_URL, venta);
  }

  public anular(id: number) {
    return this.http.delete<{ message: string; data: Venta }>(`${this.API_URL}/${id}`);
  }
}
