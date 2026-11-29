
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';

import { Producto, Categoria } from '../../shared/models/interfaces';
import { ProductoService } from '../../shared/services/producto';
import { CategoriaService } from '../../shared/services/categoria';
import { ProveedorService, Proveedor } from '../../shared/services/proveedor';
import { TokenService } from '../../shared/services/token-service';
import { FrmProducto } from '../forms/frm-producto/frm-producto';

@Component({
  imports: [FormsModule],
  selector: 'app-producto-component',
  styleUrl: './producto-component.css',
  templateUrl: './producto-component.html',
})
export class ProductoComponent implements OnInit {

  private readonly srvProducto = inject(ProductoService);
  private readonly srvCategoria = inject(CategoriaService);
  private readonly srvProveedor = inject(ProveedorService);
  private readonly detector = inject(ChangeDetectorRef);
  private readonly srvTokens = inject(TokenService);
  private readonly dialog = inject(MatDialog);

  public usuarioActual = this.srvTokens.decodeToken() ?? {};

  public productos: Producto[] = [];
  public categorias: Categoria[] = [];
  public proveedores: Proveedor[] = [];

  public totalProductos = 0;
  public cargando = false;
  public mensajeError = '';
  public mostrarAlerta = false;

  public paginaActual = 1;
  public registrosPorPagina = 10;

  public filtroNombre = '';
  public filtroCodigo = '';
  public filtroCategoria = '';
  public filtroProveedor = '';
  public filtroStockBajo = false;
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
      Math.ceil(this.totalProductos / this.registrosPorPagina)
    );
  }

  ngOnInit(): void {
    this.cargarCatalogos();
    this.listarProductos();
  }

  public cargarCatalogos(): void {
    this.srvCategoria.listar(0, 100, { activo: true }).subscribe({
      next: respuesta => {
        this.categorias = respuesta.data;
        this.detector.markForCheck();
      },
      error: error => console.error('Error al cargar categorías:', error)
    });

    this.srvProveedor.listar().subscribe({
      next: respuesta => {
        this.proveedores = respuesta.data.filter(p => p.activo);
        this.detector.markForCheck();
      },
      error: error => console.error('Error al cargar proveedores:', error)
    });
  }

  public listarProductos(): void {
    this.cargando = true;
    this.mensajeError = '';

    const offset = (this.paginaActual - 1) * this.registrosPorPagina;

    const filtros: {
      nombre?: string;
      codigo?: string;
      categoria_id?: number;
      proveedor_id?: number;
      stock_bajo?: boolean;
      activo?: boolean;
    } = {};

    if (this.filtroNombre.trim()) {
      filtros.nombre = this.filtroNombre.trim();
    }

    if (this.filtroCodigo.trim()) {
      filtros.codigo = this.filtroCodigo.trim();
    }

    if (this.filtroCategoria) {
      filtros.categoria_id = Number(this.filtroCategoria);
    }

    if (this.filtroProveedor) {
      filtros.proveedor_id = Number(this.filtroProveedor);
    }

    if (this.filtroStockBajo) {
      filtros.stock_bajo = true;
    }

    if (this.filtroActivo !== '') {
      filtros.activo = this.filtroActivo === 'true';
    }

    this.srvProducto.listar(
      offset,
      this.registrosPorPagina,
      filtros
    ).subscribe({
      next: respuesta => {
        this.productos = respuesta.data;
        this.totalProductos = respuesta.pagination.total;
        this.cargando = false;
        this.detector.markForCheck();
      },
      error: error => {
        console.error('Error al consultar productos:', error);
        this.mensajeError = 'No fue posible cargar los productos.';
        this.cargando = false;
        this.detector.markForCheck();
      }
    });
  }

  public buscarProductos(): void {
    this.paginaActual = 1;
    this.listarProductos();
  }

  public crearProducto(): void {
    const dialogRef = this.dialog.open(FrmProducto, {
      width: '650px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: null
    });

    dialogRef.afterClosed().subscribe(datos => {
      if (datos) {
        this.srvProducto.crear(datos).subscribe({
          next: () => this.listarProductos(),
          error: error => {
            console.error('Error al crear producto:', error);
            this.mensajeError = error.error?.error ||
              'No fue posible crear el producto.';
            this.mostrarAlerta = true;
            this.detector.markForCheck();
          }
        });
      }
    });
  }

  public editarProducto(producto: Producto): void {
    const dialogRef = this.dialog.open(FrmProducto, {
      width: '650px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: producto
    });

    dialogRef.afterClosed().subscribe(datos => {
      if (datos) {
        this.srvProducto.actualizar(producto.id, datos).subscribe({
          next: () => this.listarProductos(),
          error: error => {
            console.error('Error al actualizar producto:', error);
            this.mensajeError = error.error?.error ||
              'No fue posible actualizar el producto.';
            this.mostrarAlerta = true;
            this.detector.markForCheck();
          }
        });
      }
    });
  }

  public productoEliminar: Producto | null = null;
  public mostrarConfirmacion = false;

  public eliminarProducto(producto: Producto): void {
    this.productoEliminar = producto;
    this.mostrarConfirmacion = true;
  }

  public cancelarEliminacion(): void {
    this.mostrarConfirmacion = false;
    this.productoEliminar = null;
  }

  public confirmarEliminacion(): void {
    if (!this.productoEliminar) return;

    const id = this.productoEliminar.id;

    this.srvProducto.eliminar(id).subscribe({
      next: () => {
        this.cancelarEliminacion();

        if (this.productos.length === 1 && this.paginaActual > 1) {
          this.paginaActual--;
        }

        this.listarProductos();
      },
      error: error => {
        console.error('Error al eliminar producto:', error);

        this.cancelarEliminacion();

        this.mensajeError = error.status === 409
          ? 'No se puede eliminar este producto porque tiene ventas registradas. Desactívelo en su lugar.'
          : error.error?.error || 'No fue posible eliminar el producto.';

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
