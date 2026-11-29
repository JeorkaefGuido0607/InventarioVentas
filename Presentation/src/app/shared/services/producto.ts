
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Producto, ProductosResponse } from '../models/interfaces';

@Injectable({
    providedIn: 'root'
})
export class ProductoService {

    private readonly http = inject(HttpClient);
    private readonly API_URL = environment.servidor + '/productos';

    public listar(
        offset = 0,
        limit = 10,
        filtros: {
            nombre?: string;
            codigo?: string;
            categoria_id?: number;
            proveedor_id?: number;
            stock_bajo?: boolean;
            activo?: boolean;
        } = {}
    ) {
        return this.http.get<ProductosResponse>(
            `${this.API_URL}/filter/${offset}/${limit}`,
            { params: filtros }
        );
    }

    public obtener(id: number) {
        return this.http.get<{ data: Producto }>(
            `${this.API_URL}/${id}`
        );
    }

    public buscarPorCodigo(codigo: string) {
        return this.http.get<{ data: Producto }>(
            `${this.API_URL}/codigo/${encodeURIComponent(codigo)}`
        );
    }

    public crear(producto: Partial<Producto>) {
        return this.http.post<{ data: Producto }>(
            this.API_URL,
            producto
        );
    }

    public actualizar(id: number, datos: Partial<Producto>) {
        return this.http.put<{ data: Producto }>(
            `${this.API_URL}/${id}`,
            datos
        );
    }

    public eliminar(id: number) {
        return this.http.delete<{ message: string }>(
            `${this.API_URL}/${id}`
        );
    }
}
