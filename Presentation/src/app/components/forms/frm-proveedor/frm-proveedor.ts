
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Proveedor } from '../../../shared/services/proveedor';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-frm-proveedor',
  styleUrl: './frm-proveedor.css',
  templateUrl: './frm-proveedor.html',
})
export class FrmProveedor {

  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<FrmProveedor>);

  public proveedor = inject<Proveedor | null>(
    MAT_DIALOG_DATA,
    { optional: true }
  );

  public formulario: FormGroup = this.fb.group({
    cedula_juridica: [
      this.proveedor?.cedula_juridica ?? '',
      [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(20)
      ]
    ],
    nombre: [
      this.proveedor?.nombre ?? '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(150)
      ]
    ],
    telefono: [
      this.proveedor?.telefono ?? '',
      [Validators.maxLength(20)]
    ],
    correo: [
      this.proveedor?.correo ?? '',
      [Validators.email, Validators.maxLength(150)]
    ],
    direccion: [
      this.proveedor?.direccion ?? '',
      [Validators.maxLength(255)]
    ],
    activo: [this.proveedor?.activo ?? true]
  });

  public get esEdicion(): boolean {
    return this.proveedor !== null;
  }

  public guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = { ...this.formulario.value };

    if (!datos.telefono) datos.telefono = null;
    if (!datos.correo) datos.correo = null;
    if (!datos.direccion) datos.direccion = null;

    this.dialogRef.close(datos);
  }

  public cancelar(): void {
    this.dialogRef.close();
  }
}
