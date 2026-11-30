import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Cliente } from '../../shared/models/interfaces';
import { ClienteService } from '../../shared/services/cliente';
import { TokenService } from '../../shared/services/token-service';
import { FrmCliente } from '../forms/frm-cliente/frm-cliente';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-cliente-component',
  styleUrl: '../../shared/styles/modulo.css',
  templateUrl: './cliente-component.html',
})
export class ClienteComponent implements OnInit {
  private readonly srvCliente = inject(ClienteService);
  private readonly srvTokens = inject(TokenService);
  private readonly dialog = inject(MatDialog);

  private readonly rol: string = this.srvTokens.decodeToken()?.rol ?? '';
  public readonly puedeEliminar = this.rol === 'Admin';

  public readonly clientes = signal<Cliente[]>([]);
  public readonly total = signal(0);
  public readonly cargando = signal(false);
  public readonly error = signal('');
  public readonly exito = signal('');

  public readonly pagina = signal(1);
  public readonly porPagina = 10;
  public readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.porPagina)));

  public filtroNombre = '';
  public filtroCedula = '';

  public readonly clienteEliminar = signal<Cliente | null>(null);

  ngOnInit(): void {
    this.listar();
  }

  public listar(): void {
    this.cargando.set(true);
    this.error.set('');

    const filtros: { nombre?: string; cedula?: string } = {};
    if (this.filtroNombre.trim()) filtros.nombre = this.filtroNombre.trim();
    if (this.filtroCedula.trim()) filtros.cedula = this.filtroCedula.trim();

    this.srvCliente.listar((this.pagina() - 1) * this.porPagina, this.porPagina, filtros).subscribe({
      next: respuesta => {
        this.clientes.set(respuesta.data);
        this.total.set(respuesta.pagination.total);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No fue posible cargar los clientes.');
        this.cargando.set(false);
      }
    });
  }

  public buscar(): void {
    this.pagina.set(1);
    this.listar();
  }

  public cambiarPagina(delta: number): void {
    this.pagina.update(p => p + delta);
    this.listar();
  }

  public abrirFormulario(cliente: Cliente | null = null): void {
    const ref = this.dialog.open(FrmCliente, {
      width: '640px',
      maxWidth: '95vw',
      data: cliente,
      autoFocus: 'first-tabbable',
      ariaLabelledBy: 'titulo-frm-cliente'
    });

    ref.afterClosed().subscribe((datos?: Partial<Cliente>) => {
      if (!datos) return;

      const peticion = cliente
        ? this.srvCliente.actualizar(cliente.id, datos)
        : this.srvCliente.crear(datos);

      peticion.subscribe({
        next: () => {
          this.exito.set(cliente ? 'Cliente actualizado.' : 'Cliente registrado.');
          this.listar();
        },
        error: e => this.error.set(this.mensajeError(e, 'No fue posible guardar el cliente.'))
      });
    });
  }

  public confirmarEliminacion(): void {
    const cliente = this.clienteEliminar();
    if (!cliente) return;

    this.srvCliente.eliminar(cliente.id).subscribe({
      next: () => {
        this.clienteEliminar.set(null);
        this.exito.set('Cliente eliminado.');
        if (this.clientes().length === 1 && this.pagina() > 1) this.pagina.update(p => p - 1);
        this.listar();
      },
      error: e => {
        this.clienteEliminar.set(null);
        this.error.set(this.mensajeError(e, 'No fue posible eliminar el cliente.'));
      }
    });
  }

  public mapa(cliente: Cliente): string {
    return `https://www.openstreetmap.org/?mlat=${cliente.latitud}&mlon=${cliente.longitud}#map=17/${cliente.latitud}/${cliente.longitud}`;
  }

  // Une el mensaje de la API ("error") o los de validación ("errores") en un texto
  private mensajeError(e: { error?: { error?: string; errores?: Record<string, string> } }, porDefecto: string): string {
    if (e.error?.errores) return Object.values(e.error.errores).join(' ');
    return e.error?.error ?? porDefecto;
  }
}
