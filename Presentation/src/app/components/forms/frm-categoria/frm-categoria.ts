import { Component, inject, signal } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormField, FormRoot, form, maxLength, minLength, pattern, required } from '@angular/forms/signals';
import { Categoria } from '../../../shared/models/interfaces';
import { ErroresCampo } from '../../../shared/components/errores-campo/errores-campo';

interface CategoriaForm {
  nombre: string;
  descripcion: string;
  activo: boolean;
}

@Component({
  imports: [FormRoot, FormField, ErroresCampo],
  selector: 'app-frm-categoria',
  styleUrl: './frm-categoria.css',
  templateUrl: './frm-categoria.html',
})
export class FrmCategoria {
  private readonly dialogRef = inject(MatDialogRef<FrmCategoria>);
  public categoria = inject<Categoria | null>(MAT_DIALOG_DATA, { optional: true });

  public readonly modelo = signal<CategoriaForm>({
    nombre: this.categoria?.nombre ?? '',
    descripcion: this.categoria?.descripcion ?? '',
    activo: this.categoria?.activo ?? true
  });

  // Signal Form: las validaciones viven en el esquema y el estado de cada campo es un signal
  public readonly formulario = form(this.modelo, (c) => {
    required(c.nombre, { message: 'El nombre es obligatorio.' });
    minLength(c.nombre, 3, { message: 'Debe tener al menos 3 caracteres.' });
    maxLength(c.nombre, 100, { message: 'No puede superar los 100 caracteres.' });
    pattern(c.nombre, /^[\p{L}0-9][\p{L}0-9 ,.&()-]*$/u, { message: 'El nombre contiene caracteres no permitidos.' });
    maxLength(c.descripcion, 255, { message: 'La descripción no puede superar los 255 caracteres.' });
  }, {
    submission: {
      action: async () => {
        this.dialogRef.close(this.modelo());
      }
    }
  });

  public cancelar(): void {
    this.dialogRef.close();
  }
}
