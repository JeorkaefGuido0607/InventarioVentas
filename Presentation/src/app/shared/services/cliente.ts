import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Cliente, ClientesResponse } from '../models/interfaces';

@Service()
export class ClienteService {

  private readonly http = inject(HttpClient);
  private readonly API_URL = environment.servidor + '/clientes';

  public listar(offset = 0, limit = 10, filtros: { nombre?: string; cedula?: string } = {}) {
    return this.http.get<ClientesResponse>(
      `${this.API_URL}/filter/${offset}/${limit}`,
      { params: filtros }
    );
  }

  public crear(cliente: Partial<Cliente>) {
    return this.http.post<{ data: Cliente }>(this.API_URL, cliente);
  }

  public actualizar(id: number, datos: Partial<Cliente>) {
    return this.http.put<{ data: Cliente }>(`${this.API_URL}/${id}`, datos);
  }

  public eliminar(id: number) {
    return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`);
  }
}
