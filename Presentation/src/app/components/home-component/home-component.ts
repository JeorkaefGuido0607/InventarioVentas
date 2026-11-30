import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TokenService } from '../../shared/services/token-service';
import { AuthService } from '../../shared/services/auth-service';
import { ReporteService } from '../../shared/services/reporte';
import { Dashboard } from '../../shared/models/interfaces';
import { GraficoBarras, BarraDato } from '../../shared/components/grafico-barras/grafico-barras';
import { MonedaPipe } from '../../shared/pipes/moneda-pipe';

interface OpcionMenu {
  ruta: string;
  icono: string;
  titulo: string;
  descripcion: string;
  roles: string[];
}

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

@Component({
  imports: [RouterLink, RouterLinkActive, GraficoBarras, MonedaPipe, DatePipe],
  selector: 'app-home-component',
  styleUrl: './home-component.css',
  templateUrl: './home-component.html',
})
export class HomeComponent implements OnInit {
  private readonly srvTokens = inject(TokenService);
  private readonly srvAuth = inject(AuthService);
  private readonly srvReporte = inject(ReporteService);

  public usuarioActual = this.srvTokens.decodeToken() ?? {};

  // El Vendedor solo consulta categorías, productos y proveedores; los demás roles los gestionan
  private readonly esVendedor = this.usuarioActual.rol === 'Vendedor';

  private readonly opciones: OpcionMenu[] = [
    { ruta: '/usuarios', icono: '👥', titulo: 'Usuarios', descripcion: 'Gestiona y supervisa los usuarios del sistema.', roles: ['Admin'] },
    { ruta: '/ventas', icono: '🛒', titulo: 'Ventas', descripcion: 'Registra ventas, consulta el historial y emite comprobantes.', roles: ['Admin', 'Vendedor'] },
    { ruta: '/clientes', icono: '🧑‍🤝‍🧑', titulo: 'Clientes', descripcion: 'Administra la cartera de clientes.', roles: ['Admin', 'Vendedor'] },
    { ruta: '/inventario', icono: '📦', titulo: 'Inventario', descripcion: 'Registra entradas, salidas y ajustes y consulta el kardex.', roles: ['Admin', 'Bodeguero'] },
    { ruta: '/reportes', icono: '📊', titulo: 'Reportes', descripcion: 'Métricas de ventas e inventario con gráficos y exportación CSV.', roles: ['Admin', 'Bodeguero'] },
    {
      ruta: '/categorias', icono: '🏷️', titulo: 'Categorías', roles: ['Admin', 'Vendedor', 'Bodeguero'],
      descripcion: this.esVendedor ? 'Consulta las categorías de productos registradas.' : 'Gestiona las categorías de productos del sistema.'
    },
    {
      ruta: '/productos', icono: '🛍️', titulo: 'Productos', roles: ['Admin', 'Vendedor', 'Bodeguero'],
      descripcion: this.esVendedor ? 'Consulta los productos disponibles en el inventario.' : 'Gestiona los productos registrados en el inventario.'
    },
    {
      ruta: '/proveedores', icono: '🏢', titulo: 'Proveedores', roles: ['Admin', 'Vendedor', 'Bodeguero'],
      descripcion: this.esVendedor ? 'Consulta la información de los proveedores registrados.' : 'Gestiona la información de los proveedores.'
    },
  ];

  public readonly menu = this.opciones.filter(o => o.roles.includes(this.usuarioActual.rol));

  public readonly dashboard = signal<Dashboard | null>(null);
  public readonly cargando = signal(true);
  public readonly error = signal('');

  public readonly ventas7Dias = computed<BarraDato[]>(() =>
    (this.dashboard()?.ventas_ultimos_7_dias ?? []).map(d => ({
      etiqueta: `${DIAS[new Date(d.dia + 'T12:00:00').getDay()]} ${d.dia.slice(8, 10)}`,
      valor: d.total,
      detalle: `${d.cantidad} ${d.cantidad === 1 ? 'venta' : 'ventas'}`
    }))
  );

  public readonly topProductos = computed<BarraDato[]>(() =>
    (this.dashboard()?.top_productos_mes ?? []).map(p => ({
      etiqueta: p.nombre,
      valor: p.unidades
    }))
  );

  ngOnInit(): void {
    this.srvReporte.dashboard().subscribe({
      next: datos => {
        this.dashboard.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No fue posible cargar los indicadores. Verifique que la API esté en ejecución.');
        this.cargando.set(false);
      }
    });
  }

  public cerrarSesion(): void {
    this.srvAuth.logout();
  }
}
