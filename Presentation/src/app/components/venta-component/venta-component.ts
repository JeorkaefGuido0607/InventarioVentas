import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { METODOS_PAGO, Venta } from '../../shared/models/interfaces';
import { FiltrosVenta, VentaService } from '../../shared/services/venta';
import { TokenService } from '../../shared/services/token-service';
import { MonedaPipe } from '../../shared/pipes/moneda-pipe';
import { ComprobanteVenta } from '../comprobante-venta/comprobante-venta';

@Component({
  imports: [FormsModule, RouterLink, DatePipe, MonedaPipe, ComprobanteVenta],
  selector: 'app-venta-component',
  styleUrl: '../../shared/styles/modulo.css',
  templateUrl: './venta-component.html',
})
export class VentaComponent implements OnInit {
  private readonly srvVenta = inject(VentaService);
  private readonly srvTokens = inject(TokenService);

  public readonly puedeAnular = (this.srvTokens.decodeToken()?.rol ?? '') === 'Admin';
  public readonly metodosPago = METODOS_PAGO;

  public readonly ventas = signal<Venta[]>([]);
  public readonly total = signal(0);
  public readonly cargando = signal(false);
  public readonly error = signal('');
  public readonly exito = signal('');

  public readonly pagina = signal(1);
  public readonly porPagina = 10;
  public readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.porPagina)));

  public filtros: { desde: string; hasta: string; estado: string; metodo_pago: string; cliente: string } = {
    desde: '', hasta: '', estado: '', metodo_pago: '', cliente: ''
  };

  public readonly ventaDetalle = signal<Venta | null>(null);
  public readonly ventaAnular = signal<Venta | null>(null);

  ngOnInit(): void {
    this.listar();
  }

  public listar(): void {
    this.cargando.set(true);
    this.error.set('');

    const filtros: FiltrosVenta = {};
    for (const [clave, valor] of Object.entries(this.filtros)) {
      if (valor.trim()) (filtros as Record<string, string>)[clave] = valor.trim();
    }

    this.srvVenta.listar((this.pagina() - 1) * this.porPagina, this.porPagina, filtros).subscribe({
      next: respuesta => {
        this.ventas.set(respuesta.data);
        this.total.set(respuesta.pagination.total);
        this.cargando.set(false);
      },
      error: e => {
        this.error.set(e.error?.error ?? 'No fue posible cargar las ventas.');
        this.cargando.set(false);
      }
    });
  }

  public buscar(): void {
    this.pagina.set(1);
    this.listar();
  }

  public limpiar(): void {
    this.filtros = { desde: '', hasta: '', estado: '', metodo_pago: '', cliente: '' };
    this.buscar();
  }

  public cambiarPagina(delta: number): void {
    this.pagina.update(p => p + delta);
    this.listar();
  }

  public verDetalle(venta: Venta): void {
    this.srvVenta.obtener(venta.id).subscribe({
      next: respuesta => this.ventaDetalle.set(respuesta.data),
      error: () => this.error.set('No fue posible cargar el detalle de la venta.')
    });
  }

  public confirmarAnulacion(): void {
    const venta = this.ventaAnular();
    if (!venta) return;

    this.srvVenta.anular(venta.id).subscribe({
      next: respuesta => {
        this.ventaAnular.set(null);
        this.exito.set(respuesta.message ?? `Venta #${venta.id} anulada.`);
        this.listar();
      },
      error: e => {
        this.ventaAnular.set(null);
        this.error.set(e.error?.error ?? 'No fue posible anular la venta.');
      }
    });
  }
}
