import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Movimiento, NuevoMovimiento, Producto } from '../../shared/models/interfaces';
import { FiltrosMovimiento, MovimientoService } from '../../shared/services/movimiento';
import { ProductoService } from '../../shared/services/producto';
import { FrmMovimiento } from '../forms/frm-movimiento/frm-movimiento';

@Component({
  imports: [FormsModule, RouterLink, DatePipe],
  selector: 'app-movimiento-component',
  styleUrls: ['../../shared/styles/modulo.css', './movimiento-component.css'],
  templateUrl: './movimiento-component.html',
})
export class MovimientoComponent implements OnInit {
  private readonly srvMovimiento = inject(MovimientoService);
  private readonly srvProducto = inject(ProductoService);
  private readonly dialog = inject(MatDialog);

  public readonly tipos = ['Entrada', 'Salida', 'Ajuste', 'Venta', 'Anulación'];

  public readonly movimientos = signal<Movimiento[]>([]);
  public readonly productos = signal<Producto[]>([]);
  public readonly stockBajo = signal<Producto[]>([]);
  public readonly total = signal(0);
  public readonly cargando = signal(false);
  public readonly error = signal('');
  public readonly exito = signal('');

  public readonly pagina = signal(1);
  public readonly porPagina = 15;
  public readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.porPagina)));

  public filtros = { producto_id: '', tipo: '', desde: '', hasta: '' };

  ngOnInit(): void {
    this.cargarProductos();
    this.listar();
  }

  public cargarProductos(): void {
    this.srvProducto.listar(0, 100, { activo: true }).subscribe({
      next: respuesta => {
        this.productos.set(respuesta.data);
        this.stockBajo.set(respuesta.data.filter(p => p.stock_bajo));
      },
      error: () => this.productos.set([])
    });
  }

  public listar(): void {
    this.cargando.set(true);
    this.error.set('');

    const filtros: FiltrosMovimiento = {};
    if (this.filtros.producto_id) filtros.producto_id = Number(this.filtros.producto_id);
    if (this.filtros.tipo) filtros.tipo = this.filtros.tipo;
    if (this.filtros.desde) filtros.desde = this.filtros.desde;
    if (this.filtros.hasta) filtros.hasta = this.filtros.hasta;

    this.srvMovimiento.listar((this.pagina() - 1) * this.porPagina, this.porPagina, filtros).subscribe({
      next: respuesta => {
        this.movimientos.set(respuesta.data);
        this.total.set(respuesta.pagination.total);
        this.cargando.set(false);
      },
      error: e => {
        this.error.set(e.error?.error ?? 'No fue posible cargar los movimientos.');
        this.cargando.set(false);
      }
    });
  }

  public buscar(): void {
    this.pagina.set(1);
    this.listar();
  }

  public limpiar(): void {
    this.filtros = { producto_id: '', tipo: '', desde: '', hasta: '' };
    this.buscar();
  }

  public cambiarPagina(delta: number): void {
    this.pagina.update(p => p + delta);
    this.listar();
  }

  public registrar(): void {
    const ref = this.dialog.open(FrmMovimiento, {
      width: '620px',
      maxWidth: '95vw',
      data: this.productos(),
      autoFocus: 'first-tabbable',
      ariaLabelledBy: 'titulo-frm-movimiento'
    });

    ref.afterClosed().subscribe((datos?: NuevoMovimiento) => {
      if (!datos) return;

      this.srvMovimiento.registrar(datos).subscribe({
        next: respuesta => {
          this.exito.set(respuesta.message ?? 'Movimiento registrado.');
          this.cargarProductos();
          this.buscar();
        },
        error: e => {
          const errores = e.error?.errores as Record<string, string> | undefined;
          this.error.set(errores ? Object.values(errores).join(' ') : e.error?.error ?? 'No fue posible registrar el movimiento.');
        }
      });
    });
  }

  public diferencia(m: Movimiento): number {
    return m.stock_nuevo - m.stock_anterior;
  }
}
