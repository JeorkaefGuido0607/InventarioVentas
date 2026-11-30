import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Cliente, Cotizacion, ItemCarrito, MetodoPago, Producto } from '../../core/modelos';
import { ProductosService } from '../../core/productos.service';
import { VentasService } from '../../core/ventas.service';
import { EscanerService } from '../../core/escaner.service';
import { ClientesService } from '../../core/clientes.service';

@Component({
    selector: 'app-ventas',
    imports: [CurrencyPipe, RouterLink],
    templateUrl: './ventas.html',
    styleUrl: './ventas.css',
})
export class Ventas implements OnInit {
    private productosApi = inject(ProductosService);
    private ventasApi = inject(VentasService);
    private clientesApi = inject(ClientesService);
    escaner = inject(EscanerService);

    // Clientes para el selector; null = cliente de contado
    clientes = signal<Cliente[]>([]);
    clienteId = signal<number | null>(null);

    async ngOnInit() {
        try {
            const r = await this.clientesApi.listar(0, 100);
            this.clientes.set(r.data);
        } catch {
            // Si no se pueden cargar, la venta sigue funcionando como cliente de contado
            this.clientes.set([]);
        }
    }

    cambiarCliente(valor: string) {
        this.clienteId.set(valor ? Number(valor) : null);
    }

    readonly metodos: MetodoPago[] = ['Efectivo', 'Tarjeta', 'SINPE Móvil', 'Transferencia'];

    busqueda = signal('');
    resultados = signal<Producto[]>([]);
    carrito = signal<ItemCarrito[]>([]);
    metodo = signal<MetodoPago>('Efectivo');
    cotizacion = signal<Cotizacion | null>(null);
    mensaje = signal('');
    exito = signal('');
    cargando = signal(false);
    observaciones = signal('');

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

    async escanear() {
        try {
            const codigo = await this.escaner.escanear();
            if (codigo) {
                this.busqueda.set(codigo);
                await this.buscar();
                if (this.resultados().length === 1) {
                    await this.agregar(this.resultados()[0]);
                }
            }
        } catch (e) {
            const texto = (e as { message?: string }).message ?? '';
            if (!texto.toLowerCase().includes('cancel')) {
                this.mensaje.set(texto || 'No se pudo usar la cámara.');
            }
        }
    }

    async agregar(p: Producto) {
        this.mensaje.set('');
        this.exito.set('');

        if (!p.activo) {
            this.mensaje.set('Ese producto está inactivo.');
            return;
        }

        const lista = [...this.carrito()];
        const i = lista.findIndex((x) => x.producto.id === p.id);

        if (i >= 0) {
            if (lista[i].cantidad >= p.stock) {
                this.mensaje.set(`Solo hay ${p.stock} unidades disponibles.`);
                return;
            }
            lista[i] = { ...lista[i], cantidad: lista[i].cantidad + 1 };
        } else {
            if (p.stock < 1) {
                this.mensaje.set('No hay stock de ese producto.');
                return;
            }
            lista.push({ producto: p, cantidad: 1 });
        }

        this.carrito.set(lista);
        this.resultados.set([]);
        this.busqueda.set('');
        await this.recalcular();
    }

    // delta = +1 o -1. Si la cantidad llega a 0, quita el producto
    async cambiar(id: number, delta: number) {
        this.mensaje.set('');
        const actual = this.carrito().find((i) => i.producto.id === id);
        if (actual && delta > 0 && actual.cantidad >= actual.producto.stock) {
            this.mensaje.set(`Solo hay ${actual.producto.stock} unidades disponibles.`);
            return;
        }

        this.carrito.update((lista) =>
            lista
                .map((i) => (i.producto.id === id ? { ...i, cantidad: i.cantidad + delta } : i))
                .filter((i) => i.cantidad > 0),
        );
        await this.recalcular();
    }

    async cambiarMetodo(valor: string) {
        this.metodo.set(valor as MetodoPago);
        if (valor === 'Efectivo') this.observaciones.set('');
        await this.recalcular();
    }

    // Pide al servidor los totales (subtotal, IVA y total)
    private async recalcular() {
        if (this.carrito().length === 0) {
            this.cotizacion.set(null);
            return;
        }
        try {
            this.cotizacion.set(await this.ventasApi.cotizar(this.carrito(), this.metodo()));
        } catch (e) {
            this.mensaje.set(this.textoError(e));
        }
    }

    async confirmar() {
        if (this.carrito().length === 0) return;

        this.cargando.set(true);
        this.mensaje.set('');
        this.exito.set('');

        try {
            const venta = await this.ventasApi.registrar(
                this.carrito(), this.metodo(), this.observaciones(), this.clienteId());
            const cliente = this.clientes().find((c) => c.id === this.clienteId());
            this.exito.set(`Venta #${venta.id} registrada correctamente${cliente ? ' a ' + cliente.nombre_completo : ''}.`);
            this.carrito.set([]);
            this.cotizacion.set(null);
            this.observaciones.set('');
            this.clienteId.set(null);
        } catch (e) {
            this.mensaje.set(this.textoError(e));
        } finally {
            this.cargando.set(false);
        }
    }

    // Convierte la respuesta de error de la API en un texto para mostrar
    private textoError(e: unknown): string {
        const cuerpo = (e as HttpErrorResponse).error;
        if (cuerpo?.errores) return Object.values(cuerpo.errores).join(' ');
        if (cuerpo?.error) return cuerpo.error;
        return 'No se pudo completar la operación.';
    }
}