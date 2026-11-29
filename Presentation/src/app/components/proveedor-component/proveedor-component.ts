
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';

import { Proveedor, ProveedorService } from '../../shared/services/proveedor';
import { TokenService } from '../../shared/services/token-service';
import { FrmProveedor } from '../forms/frm-proveedor/frm-proveedor';

@Component({
  imports: [FormsModule],
  selector: 'app-proveedor-component',
  styleUrl: './proveedor-component.css',
  templateUrl: './proveedor-component.html',
})
export class ProveedorComponent implements OnInit {

  private readonly srvProveedor = inject(ProveedorService);
  private readonly detector = inject(ChangeDetectorRef);
  private readonly srvTokens = inject(TokenService);
  private readonly dialog = inject(MatDialog);

  public usuarioActual = this.srvTokens.decodeToken() ?? {};

  public proveedores: Proveedor[] = [];
  public totalProveedores = 0;
  public cargando = false;
  public mensajeError = '';
  public mostrarAlerta = false;

  public paginaActual = 1;
  public registrosPorPagina = 10;

  public filtroNombre = '';
  public filtroCedula = '';
  public filtroActivo = '';

  public get puedeCrear(): boolean {
    return this.usuarioActual.rol === 'Admin' ||
      this.usuarioActual.rol === 'Bodeguero';
  }

  public get puedeEditar(): boolean {
    return this.puedeCrear;
  }

  public get puedeEliminar(): boolean {
    return this.usuarioActual.rol === 'Admin';
  }

  public get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.totalProveedores / this.registrosPorPagina)
    );
  }

  ngOnInit(): void {
    this.listarProveedores();
  }

  public listarProveedores(): void {
    this.cargando = true;
    this.mensajeError = '';

    const offset = (this.paginaActual - 1) * this.registrosPorPagina;

    const filtros: {
      nombre?: string;
      cedula_juridica?: string;
      activo?: boolean;
    } = {};

    if (this.filtroNombre.trim()) {
      filtros.nombre = this.filtroNombre.trim();
    }

    if (this.filtroCedula.trim()) {
      filtros.cedula_juridica = this.filtroCedula.trim();
    }

    if (this.filtroActivo !== '') {
      filtros.activo = this.filtroActivo === 'true';
    }

    this.srvProveedor.listar(
      offset,
      this.registrosPorPagina,
      filtros
    ).subscribe({
      next: respuesta => {
        this.proveedores = respuesta.data;
        this.totalProveedores = respuesta.pagination.total;
        this.cargando = false;
        this.detector.markForCheck();
      },
      error: error => {
        console.error('Error al consultar proveedores:', error);
        this.mensajeError = 'No fue posible cargar los proveedores.';
        this.cargando = false;
        this.detector.markForCheck();
      }
    });
  }

  public buscarProveedores(): void {
    this.paginaActual = 1;
    this.listarProveedores();
  }

  public crearProveedor(): void {
    const dialogRef = this.dialog.open(FrmProveedor, {
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: null
    });

    dialogRef.afterClosed().subscribe(datos => {
      if (datos) {
        this.srvProveedor.crear(datos).subscribe({
          next: () => this.listarProveedores(),
          error: error => {
            console.error('Error al crear proveedor:', error);
            this.mensajeError = error.error?.error ||
              'No fue posible crear el proveedor.';
            this.mostrarAlerta = true;
            this.detector.markForCheck();
          }
        });
      }
    });
  }

  public editarProveedor(proveedor: Proveedor): void {
    const dialogRef = this.dialog.open(FrmProveedor, {
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: proveedor
    });

    dialogRef.afterClosed().subscribe(datos => {
      if (datos) {
        this.srvProveedor.actualizar(proveedor.id, datos).subscribe({
          next: () => this.listarProveedores(),
          error: error => {
            console.error('Error al actualizar proveedor:', error);
            this.mensajeError = error.error?.error ||
              'No fue posible actualizar el proveedor.';
            this.mostrarAlerta = true;
            this.detector.markForCheck();
          }
        });
      }
    });
  }

  public proveedorEliminar: Proveedor | null = null;
  public mostrarConfirmacion = false;

  public eliminarProveedor(proveedor: Proveedor): void {
    this.proveedorEliminar = proveedor;
    this.mostrarConfirmacion = true;
  }

  public cancelarEliminacion(): void {
    this.mostrarConfirmacion = false;
    this.proveedorEliminar = null;
  }

  public confirmarEliminacion(): void {
    if (!this.proveedorEliminar) return;

    const id = this.proveedorEliminar.id;

    this.srvProveedor.eliminar(id).subscribe({
      next: () => {
        this.cancelarEliminacion();

        if (
          this.proveedores.length === 1 &&
          this.paginaActual > 1
        ) {
          this.paginaActual--;
        }

        this.listarProveedores();
      },
      error: error => {
        console.error('Error al eliminar proveedor:', error);
        this.cancelarEliminacion();

        this.mensajeError = error.status === 409
          ? 'No se puede eliminar este proveedor porque tiene productos asociados.'
          : error.error?.error || 'No fue posible eliminar el proveedor.';

        this.mostrarAlerta = true;
        this.detector.markForCheck();
      }
    });
  }

  public cerrarAlerta(): void {
    this.mostrarAlerta = false;
    this.mensajeError = '';
  }
}
