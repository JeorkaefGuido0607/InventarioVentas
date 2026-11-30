import { Component, inject, signal } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormField, FormRoot, email, form, maxLength, minLength, pattern, required } from '@angular/forms/signals';
import { Proveedor } from '../../../shared/services/proveedor';
import { ErroresCampo } from '../../../shared/components/errores-campo/errores-campo';

interface ProveedorForm {
  cedula_juridica: string;
  nombre: string;
  telefono: string;
  correo: string;
  direccion: string;
  activo: boolean;
}

@Component({
  imports: [FormRoot, FormField, ErroresCampo],
  selector: 'app-frm-proveedor',
  styleUrl: './frm-proveedor.css',
  templateUrl: './frm-proveedor.html',
})
export class FrmProveedor {

  private readonly dialogRef = inject(MatDialogRef<FrmProveedor>);

  public proveedor = inject<Proveedor | null>(
    MAT_DIALOG_DATA,
    { optional: true }
  );

  public readonly modelo = signal<ProveedorForm>({
    cedula_juridica: this.proveedor?.cedula_juridica ?? '',
    nombre: this.proveedor?.nombre ?? '',
    telefono: this.proveedor?.telefono ?? '',
    correo: this.proveedor?.correo ?? '',
    direccion: this.proveedor?.direccion ?? '',
    activo: this.proveedor?.activo ?? true
  });

  public readonly formulario = form(this.modelo, (p) => {
    required(p.cedula_juridica, { message: 'La cédula jurídica es obligatoria.' });
    pattern(p.cedula_juridica, /^3\d{9}$/, { message: 'La cédula debe tener 10 dígitos y comenzar con 3, sin guiones.' });
    required(p.nombre, { message: 'El nombre es obligatorio.' });
    minLength(p.nombre, 3, { message: 'El nombre debe tener entre 3 y 150 caracteres.' });
    maxLength(p.nombre, 150, { message: 'El nombre debe tener entre 3 y 150 caracteres.' });
    pattern(p.telefono, /^\d{4}-\d{4}$/, { message: 'El teléfono debe tener el formato 0000-0000.' });
    email(p.correo, { message: 'Ingrese un correo electrónico válido.' });
    maxLength(p.correo, 150, { message: 'Máximo 150 caracteres.' });
    maxLength(p.direccion, 255, { message: 'Máximo 255 caracteres.' });
  }, {
    submission: {
      action: async () => {
        const datos = this.modelo();
        // Los campos opcionales vacíos se envían como null
        this.dialogRef.close({
          ...datos,
          telefono: datos.telefono.trim() || null,
          correo: datos.correo.trim() || null,
          direccion: datos.direccion.trim() || null
        });
      }
    }
  });

  public get esEdicion(): boolean {
    return this.proveedor !== null;
  }

  public cancelar(): void {
    this.dialogRef.close();
  }
}
