
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment.development';

export interface Proveedor {
    id: number;
    cedula_juridica: string;
    nombre: string;
    telefono: string | null;
    correo: string | null;
    direccion: string | null;
    activo: boolean;
    productos_count: number;
}

export interface ProveedoresResponse {
    data: Proveedor[];
    pagination: {
        offset: number;
        limit: number;
        total: number;
    };
}

@Injectable({
    providedIn: 'root'
})
export class ProveedorService {

    private readonly http = inject(HttpClient);
    private readonly API_URL = environment.servidor + '/proveedores';

    public listar(offset = 0, limit = 10, filtros: {
        nombre?: string;
        cedula_juridica?: string;
        activo?: boolean;
    } = {}) {
        return this.http.get<ProveedoresResponse>(
            `${this.API_URL}/filter/${offset}/${limit}`,
            { params: filtros }
        );
    }

    public obtener(id: number) {
        return this.http.get<{ data: Proveedor }>(`${this.API_URL}/${id}`);
    }

    public crear(proveedor: Partial<Proveedor>) {
        return this.http.post<{ data: Proveedor }>(this.API_URL, proveedor);
    }

    public actualizar(id: number, datos: Partial<Proveedor>) {
        return this.http.put<{ data: Proveedor }>(
            `${this.API_URL}/${id}`, datos
        );
    }

    public eliminar(id: number) {
        return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`);
    }
}
