import { Component, inject, signal } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormField, FormRoot, email, form, maxLength, pattern, required, validate } from '@angular/forms/signals';
import { Cliente } from '../../../shared/models/interfaces';
import { ErroresCampo } from '../../../shared/components/errores-campo/errores-campo';

interface ClienteForm {
  cedula: string;
  nombre_completo: string;
  telefono: string;
  correo: string;
  direccion: string;
  latitud: string;
  longitud: string;
}

const NUMERO_DECIMAL = /^-?\d{1,3}(\.\d+)?$/;

@Component({
  imports: [FormRoot, FormField, ErroresCampo],
  selector: 'app-frm-cliente',
  styleUrl: '../../../shared/styles/formulario.css',
  templateUrl: './frm-cliente.html',
})
export class FrmCliente {
  private readonly dialogRef = inject(MatDialogRef<FrmCliente>);
  public readonly cliente = inject<Cliente | null>(MAT_DIALOG_DATA, { optional: true });

  public readonly ubicando = signal(false);
  public readonly mensajeUbicacion = signal('');

  public readonly modelo = signal<ClienteForm>({
    cedula: this.cliente?.cedula ?? '',
    nombre_completo: this.cliente?.nombre_completo ?? '',
    telefono: this.cliente?.telefono ?? '',
    correo: this.cliente?.correo ?? '',
    direccion: this.cliente?.direccion ?? '',
    latitud: this.cliente?.latitud?.toString() ?? '',
    longitud: this.cliente?.longitud?.toString() ?? '',
  });

  // Mismas reglas que ClienteValidator en la capa de negocio
  public readonly frm = form(this.modelo, (c) => {
    required(c.cedula, { message: 'La cédula es obligatoria.' });
    pattern(c.cedula, /^(?:[1-9][0-9]{8}|1[0-9]{11})$/, {
      message: 'Use 9 dígitos (cédula nacional) o 12 dígitos iniciando con 1 (DIMEX), sin guiones.'
    });

    required(c.nombre_completo, { message: 'El nombre completo es obligatorio.' });
    pattern(c.nombre_completo, /^[A-Za-zÑñÁÉÍÓÚáéíóú]{2,}(?: [A-Za-zÑñÁÉÍÓÚáéíóú]{2,}){1,3}$/u, {
      message: 'Escriba nombre y apellidos (de 2 a 4 palabras, solo letras).'
    });
    validate(c.nombre_completo, ({ value }) => {
      const largo = value().trim().length;
      return largo > 0 && (largo < 11 || largo > 150)
        ? { kind: 'largo', message: 'Debe tener entre 11 y 150 caracteres.' }
        : undefined;
    });

    pattern(c.telefono, /^[2-9][0-9]{3}-[0-9]{4}$/, { message: 'Formato 0000-0000 (por ejemplo 8888-1234).' });
    email(c.correo, { message: 'Escriba un correo válido.' });
    maxLength(c.correo, 150, { message: 'Máximo 150 caracteres.' });
    maxLength(c.direccion, 255, { message: 'Máximo 255 caracteres.' });

    pattern(c.latitud, NUMERO_DECIMAL, { message: 'Latitud inválida.' });
    validate(c.latitud, ({ value }) =>
      value() !== '' && Math.abs(Number(value())) > 90
        ? { kind: 'rango', message: 'Debe estar entre -90 y 90.' } : undefined);

    pattern(c.longitud, NUMERO_DECIMAL, { message: 'Longitud inválida.' });
    validate(c.longitud, ({ value }) =>
      value() !== '' && Math.abs(Number(value())) > 180
        ? { kind: 'rango', message: 'Debe estar entre -180 y 180.' } : undefined);
  }, {
    submission: {
      action: async () => {
        this.dialogRef.close(this.datos());
      }
    }
  });

  // Usa el GPS/geolocalización del navegador para llenar latitud y longitud
  public usarUbicacion(): void {
    if (!('geolocation' in navigator)) {
      this.mensajeUbicacion.set('El navegador no permite obtener la ubicación.');
      return;
    }

    this.ubicando.set(true);
    this.mensajeUbicacion.set('');

    navigator.geolocation.getCurrentPosition(
      posicion => {
        this.modelo.update(m => ({
          ...m,
          latitud: posicion.coords.latitude.toFixed(6),
          longitud: posicion.coords.longitude.toFixed(6),
        }));
        this.ubicando.set(false);
        this.mensajeUbicacion.set('Ubicación capturada.');
      },
      () => {
        this.ubicando.set(false);
        this.mensajeUbicacion.set('No se pudo obtener la ubicación (permiso denegado o no disponible).');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  public cancelar(): void {
    this.dialogRef.close();
  }

  // Los campos vacíos se envían como null para que la API los acepte como "sin dato"
  private datos(): Partial<Cliente> {
    const m = this.modelo();
    const texto = (v: string) => (v.trim() === '' ? null : v.trim());
    const numero = (v: string) => (v.trim() === '' ? null : Number(v));

    return {
      cedula: m.cedula.trim(),
      nombre_completo: m.nombre_completo.trim(),
      telefono: texto(m.telefono),
      correo: texto(m.correo),
      direccion: texto(m.direccion),
      latitud: numero(m.latitud),
      longitud: numero(m.longitud),
    };
  }
}
