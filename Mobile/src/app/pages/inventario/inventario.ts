import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Producto } from '../../core/modelos';
import { ProductosService } from '../../core/productos.service';
import { MovimientosService, TipoMovimiento } from '../../core/movimientos.service';

@Component({
  selector: 'app-inventario',
  imports: [RouterLink],
  templateUrl: './inventario.html',
  styleUrl: './inventario.css',
})
export class Inventario {
  private productosApi = inject(ProductosService);
  private movimientosApi = inject(MovimientosService);

  readonly tipos: TipoMovimiento[] = ['Entrada', 'Salida', 'Ajuste'];

  busqueda = signal('');
  resultados = signal<Producto[]>([]);
  producto = signal<Producto | null>(null);
  tipo = signal<TipoMovimiento>('Entrada');
  cantidad = signal('');
  motivo = signal('');
  mensaje = signal('');
  exito = signal('');
  cargando = signal(false);

  enviar(evento: Event) {
    evento.preventDefault();
    this.buscar();
  }

  // Si el texto es un código (solo números) busca por código; si no, por nombre
  async buscar() {
    const texto = this.busqueda().trim();
    this.mensaje.set('');
    this.exito.set('');

    if (!texto) {
      this.resultados.set([]);
      return;
    }

    try {
      if (/^\d{6,}$/.test(texto)) {
        this.resultados.set([await this.productosApi.porCodigo(texto)]);
      } else {
        const r = await this.productosApi.listar(0, 5, texto);
        this.resultados.set(r.data);
        if (r.data.length === 0) this.mensaje.set('No se encontraron productos.');
      }
    } catch (e) {
      this.resultados.set([]);
      const status = (e as HttpErrorResponse).status;
      this.mensaje.set(status === 404 ? 'No existe un producto con ese código.' : 'No se pudo buscar.');
    }
  }

  seleccionar(p: Producto) {
    this.producto.set(p);
    this.resultados.set([]);
    this.busqueda.set('');
    this.mensaje.set('');
    this.exito.set('');
  }

  cambiarTipo(valor: string) {
    this.tipo.set(valor as TipoMovimiento);
  }

  async registrar() {
    const p = this.producto();
    if (!p) return;

    this.mensaje.set('');
    this.exito.set('');

    const texto = this.cantidad().trim();
    const cantidad = Number(texto);

    if (texto === '' || !Number.isInteger(cantidad) || cantidad < 0) {
      this.mensaje.set('La cantidad debe ser un número entero.');
      return;
    }
    if (this.tipo() !== 'Ajuste' && cantidad < 1) {
      this.mensaje.set('Para una entrada o salida la cantidad debe ser mayor a 0.');
      return;
    }
    if (this.motivo().trim().length < 3) {
      this.mensaje.set('El motivo debe tener al menos 3 caracteres.');
      return;
    }

    this.cargando.set(true);
    try {
      await this.movimientosApi.registrar(p.id, this.tipo(), cantidad, this.motivo());
      // Vuelve a consultar el producto para mostrar el stock actualizado
      const actualizado = await this.productosApi.porCodigo(p.codigo);
      this.producto.set(actualizado);
      this.exito.set(`Movimiento registrado. Stock actual: ${actualizado.stock}.`);
      this.cantidad.set('');
      this.motivo.set('');
    } catch (e) {
      this.mensaje.set(this.textoError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  // Convierte la respuesta de error de la API en un texto para mostrar
  private textoError(e: unknown): string {
    const err = e as HttpErrorResponse;
    if (err.status === 403) return 'Tu rol no tiene permiso para registrar movimientos.';
    const cuerpo = err.error;
    if (cuerpo?.errores) return Object.values(cuerpo.errores).join(' ');
    if (cuerpo?.error) return cuerpo.error;
    return 'No se pudo registrar el movimiento.';
  }
}