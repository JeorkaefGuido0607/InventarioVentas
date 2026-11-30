import { Component, computed, inject, signal } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormField, FormRoot, form, max, maxLength, min, minLength, required, validate } from '@angular/forms/signals';
import { NuevoMovimiento, Producto, TipoMovimientoManual } from '../../../shared/models/interfaces';
import { ErroresCampo } from '../../../shared/components/errores-campo/errores-campo';

interface MovimientoForm {
  producto_id: string;
  tipo: TipoMovimientoManual;
  cantidad: number;
  motivo: string;
}

@Component({
  imports: [FormRoot, FormField, ErroresCampo],
  selector: 'app-frm-movimiento',
  styleUrl: '../../../shared/styles/formulario.css',
  templateUrl: './frm-movimiento.html',
})
export class FrmMovimiento {
  private readonly dialogRef = inject(MatDialogRef<FrmMovimiento>);
  public readonly productos = inject<Producto[]>(MAT_DIALOG_DATA);

  public readonly modelo = signal<MovimientoForm>({
    producto_id: '',
    tipo: 'Entrada',
    cantidad: 1,
    motivo: ''
  });

  public readonly producto = computed(() =>
    this.productos.find(p => p.id === Number(this.modelo().producto_id)) ?? null);

  // Vista previa de cómo quedará el stock (el cálculo definitivo lo hace el procedimiento almacenado)
  public readonly stockResultante = computed(() => {
    const p = this.producto();
    const { tipo, cantidad } = this.modelo();
    if (!p || !Number.isFinite(cantidad)) return null;
    if (tipo === 'Entrada') return p.stock + cantidad;
    if (tipo === 'Salida') return p.stock - cantidad;
    return cantidad;
  });

  public readonly frm = form(this.modelo, (m) => {
    required(m.producto_id, { message: 'Seleccione un producto.' });
    required(m.tipo, { message: 'Seleccione el tipo de movimiento.' });
    required(m.cantidad, { message: 'La cantidad es obligatoria.' });
    min(m.cantidad, 0, { message: 'La cantidad no puede ser negativa.' });
    max(m.cantidad, 100000, { message: 'Máximo 100 000 unidades.' });
    validate(m.cantidad, ({ value, valueOf }) => {
      const tipo = valueOf(m.tipo);
      if (tipo !== 'Ajuste' && value() < 1) {
        return { kind: 'minimo', message: `Para una ${tipo.toLowerCase()} la cantidad debe ser mayor a 0.` };
      }
      if (!Number.isInteger(value())) {
        return { kind: 'entero', message: 'Use un número entero.' };
      }
      const stock = this.producto()?.stock;
      if (tipo === 'Salida' && stock !== undefined && value() > stock) {
        return { kind: 'stock', message: `Stock insuficiente: hay ${stock} unidades.` };
      }
      return undefined;
    });
    required(m.motivo, { message: 'El motivo es obligatorio.' });
    minLength(m.motivo, 3, { message: 'Escriba al menos 3 caracteres.' });
    maxLength(m.motivo, 255, { message: 'Máximo 255 caracteres.' });
  }, {
    submission: {
      action: async () => {
        const m = this.modelo();
        const datos: NuevoMovimiento = {
          producto_id: Number(m.producto_id),
          tipo: m.tipo,
          cantidad: Number(m.cantidad),
          motivo: m.motivo.trim()
        };
        this.dialogRef.close(datos);
      }
    }
  });

  public cancelar(): void {
    this.dialogRef.close();
  }
}
