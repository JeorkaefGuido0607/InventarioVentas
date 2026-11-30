
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Producto } from '../../../shared/models/interfaces';
import { CategoriaService } from '../../../shared/services/categoria';
import { ProveedorService, Proveedor } from '../../../shared/services/proveedor';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-frm-producto',
  styleUrl: './frm-producto.css',
  templateUrl: './frm-producto.html',
})
export class FrmProducto {

  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<FrmProducto>);
  private readonly srvCategoria = inject(CategoriaService);
  private readonly srvProveedor = inject(ProveedorService);

  public producto = inject<Producto | null>(MAT_DIALOG_DATA, { optional: true });

  public categorias: any[] = [];
  public proveedores: Proveedor[] = [];

  public formulario: FormGroup = this.fb.group({
    codigo: [
      this.producto?.codigo ?? '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
        Validators.pattern(/^[A-Za-z0-9-]+$/)
      ]
    ],
    nombre: [
      this.producto?.nombre ?? '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(150)
      ]
    ],
    descripcion: [
      this.producto?.descripcion ?? '',
      [Validators.maxLength(1000)]
    ],
    categoria_id: [
      this.producto?.categoria_id ?? null,
      [Validators.required]
    ],
    proveedor_id: [
      this.producto?.proveedor_id ?? null
    ],
    precio_compra: [
      this.producto?.precio_compra ?? 0,
      [Validators.required, Validators.min(0)]
    ],
    precio_venta: [
      this.producto?.precio_venta ?? '',
      [Validators.required, Validators.min(0.01)]
    ],
    stock: [
      this.producto?.stock ?? 0,
      this.producto ? [] : [Validators.required, Validators.min(0)]
    ],
    stock_minimo: [
      this.producto?.stock_minimo ?? 5,
      [Validators.required, Validators.min(0)]
    ],
    imagen_url: [
      this.producto?.imagen_url ?? '',
      [Validators.maxLength(255)]
    ],
    activo: [this.producto?.activo ?? true]
  });

  constructor() {
    this.cargarCategorias();
    this.cargarProveedores();
  }

  public cargarCategorias(): void {
    this.srvCategoria.listar(0, 100, { activo: true }).subscribe({
      next: respuesta => {
        this.categorias = respuesta.data;
        console.log('Categorías para el filtro:', this.categorias);
      },
      error: error => console.error('Error al cargar categorías:', error)
    });
  }

  public cargarProveedores(): void {
    this.srvProveedor.listar().subscribe({
      next: respuesta => {
        this.proveedores = respuesta.data.filter(p => p.activo);
      },
      error: error => console.error('Error al cargar proveedores:', error)
    });
  }

  public get esEdicion(): boolean {
    return this.producto !== null;
  }

  public guardar(): void {
    if (this.formulario.invalid || this.precioVentaMenorCompra) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = { ...this.formulario.value };

    if (datos.proveedor_id === '' || datos.proveedor_id === null) {
      datos.proveedor_id = null;
    }

    delete datos.stock;

    if (!this.esEdicion) {
      datos.stock = this.formulario.value.stock;
    }

    if (this.producto) {
      delete datos.stock;
    }

    this.dialogRef.close(datos);
  }

  public cancelar(): void {
    this.dialogRef.close();
  }

  public get precioVentaMenorCompra(): boolean {
    const compra = Number(this.formulario.get('precio_compra')?.value);
    const venta = Number(this.formulario.get('precio_venta')?.value);

    return venta < compra;
  }
}
