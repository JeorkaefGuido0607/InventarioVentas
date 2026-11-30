import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Movimiento, MovimientosResponse, NuevoMovimiento } from '../models/interfaces';

export interface FiltrosMovimiento {
  producto_id?: number;
  tipo?: string;
  desde?: string;
  hasta?: string;
}

@Service()
export class MovimientoService {

  private readonly http = inject(HttpClient);
  private readonly API_URL = environment.servidor + '/movimientos';

  public listar(offset = 0, limit = 10, filtros: FiltrosMovimiento = {}) {
    return this.http.get<MovimientosResponse>(
      `${this.API_URL}/filter/${offset}/${limit}`,
      { params: { ...filtros } }
    );
  }

  public registrar(movimiento: NuevoMovimiento) {
    return this.http.post<{ message: string; data: Movimiento }>(this.API_URL, movimiento);
  }
}
