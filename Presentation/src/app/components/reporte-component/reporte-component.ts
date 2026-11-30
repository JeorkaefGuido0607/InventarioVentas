import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NombreReporte, ReporteService } from '../../shared/services/reporte';
import { TokenService } from '../../shared/services/token-service';
import {
  FiltrosReporte, ReporteInventario, ReporteMetodoPago, ReporteProductosVendidos,
  ReporteVentasCategoria, ReporteVentasPeriodo, ReporteVentasVendedor
} from '../../shared/models/interfaces';
import { BarraDato, GraficoBarras } from '../../shared/components/grafico-barras/grafico-barras';
import { MonedaPipe } from '../../shared/pipes/moneda-pipe';

interface OpcionReporte {
  id: NombreReporte;
  titulo: string;
  descripcion: string;
  usaFechas: boolean;
  roles: string[];
}

type DatosReporte =
  | ReporteVentasPeriodo | ReporteProductosVendidos | ReporteVentasCategoria
  | ReporteVentasVendedor | ReporteMetodoPago | ReporteInventario;

// Fecha local en formato AAAA-MM-DD (lo que espera la API)
function isoLocal(fecha: Date): string {
  const desfase = fecha.getTimezoneOffset() * 60000;
  return new Date(fecha.getTime() - desfase).toISOString().slice(0, 10);
}

@Component({
  imports: [FormsModule, RouterLink, GraficoBarras, MonedaPipe],
  selector: 'app-reporte-component',
  styleUrls: ['../../shared/styles/modulo.css', './reporte-component.css'],
  templateUrl: './reporte-component.html',
})
export class ReporteComponent implements OnInit {
  private readonly srvReporte = inject(ReporteService);
  private readonly rol: string = inject(TokenService).decodeToken()?.rol ?? '';

  private readonly todos: OpcionReporte[] = [
    { id: 'ventas-periodo', titulo: 'Ventas por período', descripcion: 'Total vendido por día o por mes.', usaFechas: true, roles: ['Admin'] },
    { id: 'productos-mas-vendidos', titulo: 'Productos más vendidos', descripcion: 'Ranking por unidades vendidas.', usaFechas: true, roles: ['Admin'] },
    { id: 'ventas-categoria', titulo: 'Ventas por categoría', descripcion: 'Ingresos y participación de cada categoría.', usaFechas: true, roles: ['Admin'] },
    { id: 'ventas-vendedor', titulo: 'Desempeño por vendedor', descripcion: 'Ventas y ticket promedio de cada vendedor.', usaFechas: true, roles: ['Admin'] },
    { id: 'ventas-metodo-pago', titulo: 'Ventas por método de pago', descripcion: 'Cómo pagan los clientes.', usaFechas: true, roles: ['Admin'] },
    { id: 'inventario', titulo: 'Estado del inventario', descripcion: 'Stock bajo y valor del inventario por categoría.', usaFechas: false, roles: ['Admin', 'Bodeguero'] },
  ];

  public readonly reportes = this.todos.filter(r => r.roles.includes(this.rol));
  public readonly seleccionado = signal<OpcionReporte>(this.reportes[0]);

  public readonly datos = signal<DatosReporte | null>(null);
  public readonly cargando = signal(false);
  public readonly descargando = signal(false);
  public readonly error = signal('');
  public readonly aviso = signal('');

  public filtros: { desde: string; hasta: string; agrupar: 'dia' | 'mes'; limite: number } = {
    desde: isoLocal(new Date(Date.now() - 29 * 86400000)),
    hasta: isoLocal(new Date()),
    agrupar: 'dia',
    limite: 10
  };

  // Vistas tipadas de los datos según el reporte seleccionado
  public readonly periodo = computed(() => this.seleccionado().id === 'ventas-periodo' ? this.datos() as ReporteVentasPeriodo : null);
  public readonly productos = computed(() => this.seleccionado().id === 'productos-mas-vendidos' ? this.datos() as ReporteProductosVendidos : null);
  public readonly categorias = computed(() => this.seleccionado().id === 'ventas-categoria' ? this.datos() as ReporteVentasCategoria : null);
  public readonly vendedores = computed(() => this.seleccionado().id === 'ventas-vendedor' ? this.datos() as ReporteVentasVendedor : null);
  public readonly metodos = computed(() => this.seleccionado().id === 'ventas-metodo-pago' ? this.datos() as ReporteMetodoPago : null);
  public readonly inventario = computed(() => this.seleccionado().id === 'inventario' ? this.datos() as ReporteInventario : null);

  public readonly grafico = computed<BarraDato[]>(() => {
    const plural = (n: number, s: string) => `${n} ${n === 1 ? s : s + 's'}`;

    if (this.periodo()) {
      return this.periodo()!.data.map(f => ({
        etiqueta: f.periodo.length === 7 ? f.periodo : f.periodo.slice(8, 10) + '/' + f.periodo.slice(5, 7),
        valor: f.total,
        detalle: plural(f.cantidad_ventas, 'venta')
      }));
    }
    if (this.productos()) {
      return this.productos()!.data.map(f => ({ etiqueta: f.nombre, valor: f.unidades_vendidas, detalle: `${f.categoria} · ${plural(f.cantidad_ventas, 'venta')}` }));
    }
    if (this.categorias()) {
      return this.categorias()!.data.map(f => ({ etiqueta: f.categoria, valor: f.ingresos, detalle: `${f.porcentaje} % del total` }));
    }
    if (this.vendedores()) {
      return this.vendedores()!.data.map(f => ({ etiqueta: f.nombre_completo, valor: f.total, detalle: plural(f.cantidad_ventas, 'venta') }));
    }
    if (this.metodos()) {
      return this.metodos()!.data.map(f => ({ etiqueta: f.metodo_pago, valor: f.total, detalle: plural(f.cantidad_ventas, 'venta') }));
    }
    if (this.inventario()) {
      return this.inventario()!.valorizacion.map(f => ({ etiqueta: f.categoria, valor: f.valor_costo, detalle: `${f.unidades} unidades` }));
    }
    return [];
  });

  ngOnInit(): void {
    if (this.reportes.length > 0) this.generar();
  }

  public seleccionar(opcion: OpcionReporte): void {
    if (opcion.id === this.seleccionado().id) return;
    this.seleccionado.set(opcion);
    this.datos.set(null);
    this.generar();
  }

  // Flechas izquierda/derecha para moverse entre pestañas (patrón ARIA de tabs)
  public teclaPestana(evento: KeyboardEvent, indice: number): void {
    const paso = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (paso === 0) return;
    evento.preventDefault();
    const siguiente = (indice + paso + this.reportes.length) % this.reportes.length;
    this.seleccionar(this.reportes[siguiente]);
    document.getElementById('tab-' + this.reportes[siguiente].id)?.focus();
  }

  public generar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.aviso.set('');

    this.srvReporte.generar<DatosReporte>(this.seleccionado().id, this.parametros()).subscribe({
      next: datos => {
        this.datos.set(datos);
        this.cargando.set(false);
      },
      error: e => {
        this.datos.set(null);
        this.cargando.set(false);
        const errores = e.error?.errores as Record<string, string> | undefined;
        this.error.set(errores ? Object.values(errores).join(' ') : e.error?.error ?? 'No fue posible generar el reporte.');
      }
    });
  }

  public exportar(): void {
    this.descargando.set(true);
    this.srvReporte.descargarCsv(this.seleccionado().id, this.parametros()).subscribe({
      next: nombre => {
        this.descargando.set(false);
        this.aviso.set(`Se descargó el archivo ${nombre}.`);
      },
      error: () => {
        this.descargando.set(false);
        this.error.set('No fue posible exportar el reporte.');
      }
    });
  }

  private parametros(): FiltrosReporte {
    const opcion = this.seleccionado();
    if (!opcion.usaFechas) return {};

    const filtros: FiltrosReporte = { desde: this.filtros.desde, hasta: this.filtros.hasta };
    if (opcion.id === 'ventas-periodo') filtros.agrupar = this.filtros.agrupar;
    if (opcion.id === 'productos-mas-vendidos') filtros.limite = this.filtros.limite;
    return filtros;
  }
}
