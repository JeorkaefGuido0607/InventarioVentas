import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Home } from './pages/home/home';
import { authGuard } from './core/auth.guard';
import { Productos } from './pages/productos/productos';
import { Escaner } from './pages/escaner/escaner';
import { Ventas } from './pages/ventas/ventas';
import { Clientes } from './pages/clientes/clientes';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'inicio', component: Home, canActivate: [authGuard] },
  { path: 'productos', component: Productos, canActivate: [authGuard] },
  { path: 'escaner', component: Escaner, canActivate: [authGuard] },
  { path: 'ventas', component: Ventas, canActivate: [authGuard] },
  { path: 'clientes', component: Clientes, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
  
];