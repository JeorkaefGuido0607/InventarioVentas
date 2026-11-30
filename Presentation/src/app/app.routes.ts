
import { Routes } from '@angular/router';
import { LoginComponent } from './components/login-component/login-component/login-component';
import { HomeComponent } from './components/home-component/home-component';
import { authGuard } from './shared/helpers/guards/auth-guard';
import { roleGuard } from './shared/helpers/guards/role-guard';
import { AdminComponent } from './components/admin-component/admin-component';
import { CategoriaComponent } from './components/categoria-component/categoria-component';
import { ProductoComponent } from './components/producto-component/producto-component';
import { ProveedorComponent } from './components/proveedor-component/proveedor-component';
import { UsuarioComponent } from './components/usuario-component/usuario-component';

export const routes: Routes = [{
  path: 'login',
  component: LoginComponent,
  title: 'Iniciar sesión · InventarioVentas'
},

{
  path: 'home',
  component: HomeComponent,
  canActivate: [authGuard, roleGuard],
  data: {
    roles: ['Admin', 'Vendedor', 'Bodeguero']
  },
  title: 'Inicio · InventarioVentas'
},

{
  path: 'admin',
  component: AdminComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin'] },
  title: 'Usuarios · InventarioVentas'
},

{
  path: 'usuarios',
  component: UsuarioComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin'] },
  title: 'Usuarios · InventarioVentas'
},

{
  path: '',
  redirectTo: 'login',
  pathMatch: 'full'
},

{
  path: 'categorias',
  component: CategoriaComponent,
  canActivate: [authGuard, roleGuard],
  data: {
    roles: ['Admin', 'Vendedor', 'Bodeguero']
  },
  title: 'Categorías · InventarioVentas'
},

{
  path: 'productos',
  component: ProductoComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin', 'Vendedor', 'Bodeguero'] },
  title: 'Productos · InventarioVentas'
},

{
  path: 'proveedores',
  component: ProveedorComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin', 'Vendedor', 'Bodeguero'] },
  title: 'Proveedores · InventarioVentas'
},

// Módulos con carga diferida (lazy loading)
{
  path: 'ventas',
  loadComponent: () => import('./components/venta-component/venta-component').then(m => m.VentaComponent),
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin', 'Vendedor'] },
  title: 'Ventas · InventarioVentas'
},

{
  path: 'ventas/nueva',
  loadComponent: () => import('./components/venta-nueva/venta-nueva').then(m => m.VentaNueva),
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin', 'Vendedor'] },
  title: 'Nueva venta · InventarioVentas'
},

{
  path: 'clientes',
  loadComponent: () => import('./components/cliente-component/cliente-component').then(m => m.ClienteComponent),
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin', 'Vendedor'] },
  title: 'Clientes · InventarioVentas'
},

{
  path: 'inventario',
  loadComponent: () => import('./components/movimiento-component/movimiento-component').then(m => m.MovimientoComponent),
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin', 'Bodeguero'] },
  title: 'Inventario · InventarioVentas'
},

{
  path: 'reportes',
  loadComponent: () => import('./components/reporte-component/reporte-component').then(m => m.ReporteComponent),
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin', 'Bodeguero'] },
  title: 'Reportes · InventarioVentas'
},

// Rutas anteriores de los paneles por rol
{ path: 'vendedor', redirectTo: 'ventas' },
{ path: 'bodeguero', redirectTo: 'inventario' },

{ path: '**', redirectTo: 'login' },
];
