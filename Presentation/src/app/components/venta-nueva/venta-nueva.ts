import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { FormField, FormRoot, form, max, maxLength, min, required } from '@angular/forms/signals';
import { Cliente, Cotizacion, METODOS_PAGO, MetodoPago, NuevaVenta, Producto, Venta } from '../../shared/models/interfaces';
import { ClienteService } from '../../shared/services/cliente';
import { ProductoService } from '../../shared/services/producto';
import { VentaService } from '../../shared/services/venta';
import { MonedaPipe } from '../../shared/pipes/moneda-pipe';
import { ErroresCampo } from '../../shared/components/errores-campo/errores-campo';
import { ComprobanteVenta } from '../comprobante-venta/comprobante-venta';

interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

interface EncabezadoVenta {
  cliente_id: string;
  metodo_pago: MetodoPago;
  descuento_porcentaje: number;
  observaciones: string;
}

@Component({
  imports: [RouterLink, FormRoot, FormField, MonedaPipe, ErroresCampo, ComprobanteVenta],
  selector: 'app-venta-nueva',
  styleUrls: ['../../shared/styles/modulo.css', './venta-nueva.css'],
  templateUrl: './venta-nueva.html',
})
export class VentaNueva implements OnInit {
  private readonly srvVenta = inject(VentaService);
  private readonly srvProducto = inject(ProductoService);
  private readonly srvCliente = inject(ClienteService);

  public readonly metodosPago = METODOS_PAGO;
  public readonly clientes = signal<Cliente[]>([]);

  // Búsqueda de productos
  public readonly textoBusqueda = signal('');
  public readonly resultados = signal<Producto[]>([]);
  public readonly buscando = signal(false);
  public readonly mensajeBusqueda = signal('');

  // Carrito y totales
  public readonly carrito = signal<ItemCarrito[]>([]);
  public readonly cotizacion = signal<Cotizacion | null>(null);
  public readonly calculando = signal(false);
  public readonly error = signal('');
  public readonly guardando = signal(false);
  public readonly ventaRegistrada = signal<Venta | null>(null);

  private cotizando?: Subscription;

  public readonly unidades = computed(() => this.carrito().reduce((t, i) => t + i.cantidad, 0));

  public readonly encabezado = signal<EncabezadoVenta>({
    cliente_id: '',
    metodo_pago: 'Efectivo',
    descuento_porcentaje: 0,
    observaciones: ''
  });

  // Signal Form del encabezado; las reglas coinciden con VentaValidator de la API
  public readonly frm = form(this.encabezado, (v) => {
    required(v.metodo_pago, { message: 'Seleccione el método de pago.' });
    required(v.descuento_porcentaje, { message: 'Indique el descuento (0 si no aplica).' });
    min(v.descuento_porcentaje, 0, { message: 'El descuento no puede ser negativo.' });
    max(v.descuento_porcentaje, 50, { message: 'El descuento máximo es 50 %.' });
    maxLength(v.observaciones, 255, { message: 'Máximo 255 caracteres.' });
  }, {
    submission: {
      action: async () => this.registrar()
    }
  });

  ngOnInit(): void {
    this.srvCliente.listar(0, 100).subscribe({
      next: respuesta => this.clientes.set(respuesta.data),
      error: () => this.clientes.set([])
    });
  }

  // Busca por código de barras exacto y, si no aparece, por nombre
  public buscar(): void {
    const texto = this.textoBusqueda().trim();
    if (!texto) return;

    this.buscando.set(true);
    this.mensajeBusqueda.set('');

    this.srvProducto.buscarPorCodigo(texto).subscribe({
      next: respuesta => {
        this.buscando.set(false);
        this.resultados.set([]);
        this.agregar(respuesta.data);
        this.textoBusqueda.set('');
      },
      error: () => {
        this.srvProducto.listar(0, 8, { nombre: texto, activo: true }).subscribe({
          next: respuesta => {
            this.buscando.set(false);
            this.resultados.set(respuesta.data);
            this.mensajeBusqueda.set(respuesta.data.length
              ? `${respuesta.data.length} productos encontrados.`
              : 'No se encontraron productos activos con ese nombre o código.');
          },
          error: () => {
            this.buscando.set(false);
            this.mensajeBusqueda.set('No fue posible buscar productos.');
          }
        });
      }
    });
  }

  public agregar(producto: Producto): void {
    if (!producto.activo) {
      this.mensajeBusqueda.set(`${producto.nombre} está inactivo y no se puede vender.`);
      return;
    }

    const existente = this.carrito().find(i => i.producto.id === producto.id);
    const cantidadActual = existente?.cantidad ?? 0;

    if (cantidadActual + 1 > producto.stock) {
      this.mensajeBusqueda.set(`No hay más unidades disponibles de ${producto.nombre} (stock: ${producto.stock}).`);
      return;
    }

    this.carrito.update(items => existente
      ? items.map(i => i.producto.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i)
      : [...items, { producto, cantidad: 1 }]);

    this.mensajeBusqueda.set(`${producto.nombre} agregado a la venta.`);
    this.recalcular();
  }

  public cambiarCantidad(item: ItemCarrito, valor: string): void {
    const cantidad = Math.floor(Number(valor));
    const valida = Number.isFinite(cantidad) ? Math.min(Math.max(cantidad, 1), item.producto.stock) : 1;

    this.carrito.update(items =>
      items.map(i => i.producto.id === item.producto.id ? { ...i, cantidad: valida } : i));
    this.recalcular();
  }

  public quitar(item: ItemCarrito): void {
    this.carrito.update(items => items.filter(i => i.producto.id !== item.producto.id));
    this.recalcular();
  }

  // El servidor calcula precios, descuento e IVA; aquí solo se muestra el resultado
  public recalcular(): void {
    if (this.carrito().length === 0 || this.frm.descuento_porcentaje().invalid()) {
      this.cotizando?.unsubscribe();
      this.calculando.set(false);
      this.cotizacion.set(null);
      return;
    }

    // Si hay un cálculo anterior en curso se cancela, para que una respuesta vieja no pise a la nueva
    this.cotizando?.unsubscribe();
    this.calculando.set(true);
    this.cotizando = this.srvVenta.cotizar(this.cuerpo()).subscribe({
      next: respuesta => {
        this.cotizacion.set(respuesta.data);
        this.calculando.set(false);
        this.error.set('');
      },
      error: e => {
        this.cotizacion.set(null);
        this.calculando.set(false);
        this.error.set(this.mensajeError(e, 'No fue posible calcular la venta.'));
      }
    });
  }

  public nuevaVenta(): void {
    this.ventaRegistrada.set(null);
    this.carrito.set([]);
    this.cotizacion.set(null);
    this.resultados.set([]);
    this.mensajeBusqueda.set('');
    this.encabezado.set({ cliente_id: '', metodo_pago: 'Efectivo', descuento_porcentaje: 0, observaciones: '' });
  }

  private registrar(): void {
    if (this.carrito().length === 0) {
      this.error.set('Agregue al menos un producto a la venta.');
      return;
    }

    this.guardando.set(true);
    this.srvVenta.registrar(this.cuerpo()).subscribe({
      next: respuesta => {
        this.guardando.set(false);
        this.ventaRegistrada.set(respuesta.data);
      },
      error: e => {
        this.guardando.set(false);
        this.error.set(this.mensajeError(e, 'No fue posible registrar la venta.'));
      }
    });
  }

  // Solo se envían id y cantidad: el precio lo pone el servidor desde el catálogo
  private cuerpo(): NuevaVenta {
    const e = this.encabezado();
    const venta: NuevaVenta = {
      metodo_pago: e.metodo_pago,
      descuento_porcentaje: Number(e.descuento_porcentaje) || 0,
      detalle: this.carrito().map(i => ({ producto_id: i.producto.id, cantidad: i.cantidad }))
    };
    if (e.cliente_id) venta.cliente_id = Number(e.cliente_id);
    if (e.observaciones.trim()) venta.observaciones = e.observaciones.trim();
    return venta;
  }

  private mensajeError(e: { error?: { error?: string; errores?: Record<string, string> } }, porDefecto: string): string {
    if (e.error?.errores) return Object.values(e.error.errores).join(' ');
    return e.error?.error ?? porDefecto;
  }
}
