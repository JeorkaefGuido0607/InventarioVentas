import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import { API_URL } from './api.config';
import { Cliente, Paginado } from './modelos';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private http = inject(HttpClient);

  listar(offset: number, limit: number, nombre = ''): Promise<Paginado<Cliente>> {
    const params = nombre ? new HttpParams().set('nombre', nombre) : undefined;
    return firstValueFrom(
      this.http.get<Paginado<Cliente>>(`${API_URL}/clientes/filter/${offset}/${limit}`, { params }),
    );
  }

  crear(datos: Partial<Cliente>): Promise<Cliente> {
    return firstValueFrom(
      this.http.post<{ data: Cliente }>(`${API_URL}/clientes`, datos).pipe(map((r) => r.data)),
    );
  }

  actualizar(id: number, datos: Partial<Cliente>): Promise<Cliente> {
    return firstValueFrom(
      this.http.put<{ data: Cliente }>(`${API_URL}/clientes/${id}`, datos).pipe(map((r) => r.data)),
    );
  }
}
