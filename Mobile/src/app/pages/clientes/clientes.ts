import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormField, FormRoot, email, form, pattern, required, validate } from '@angular/forms/signals';
import { Cliente } from '../../core/modelos';
import { ClientesService } from '../../core/clientes.service';
import { UbicacionService } from '../../core/ubicacion.service';

interface ClienteForm {
  cedula: string;
  nombre_completo: string;
  telefono: string;
  correo: string;
  direccion: string;
}

const VACIO: ClienteForm = { cedula: '', nombre_completo: '', telefono: '', correo: '', direccion: '' };

@Component({
  selector: 'app-clientes',
  imports: [RouterLink, FormRoot, FormField],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css',
})
export class Clientes implements OnInit {
  private api = inject(ClientesService);
  ubicacion = inject(UbicacionService);

  // Lista
  clientes = signal<Cliente[]>([]);
  total = signal(0);
  busqueda = signal('');
  cargando = signal(false);
  mensaje = signal('');
  exito = signal('');

  // Formulario: null = viendo la lista, 'nuevo' o el cliente que se edita
  editando = signal<Cliente | 'nuevo' | null>(null);
  guardando = signal(false);
  coordenadas = signal<{ latitud: number; longitud: number; precision?: number } | null>(null);
  ubicando = signal(false);
  avisoGps = signal('');

  modelo = signal<ClienteForm>({ ...VACIO });

  // Mismas reglas que ClienteValidator de la API
  frm = form(this.modelo, (c) => {
    required(c.cedula, { message: 'La cédula es obligatoria.' });
    pattern(c.cedula, /^(?:[1-9][0-9]{8}|1[0-9]{11})$/, {
      message: '9 dígitos (nacional) o 12 iniciando con 1 (DIMEX), sin guiones.',
    });
    required(c.nombre_completo, { message: 'El nombre es obligatorio.' });
    pattern(c.nombre_completo, /^[A-Za-zÑñÁÉÍÓÚáéíóú]{2,}(?: [A-Za-zÑñÁÉÍÓÚáéíóú]{2,}){1,3}$/u, {
      message: 'Nombre y apellidos, solo letras (de 2 a 4 palabras).',
    });
    validate(c.nombre_completo, ({ value }) => {
      const largo = value().trim().length;
      return largo > 0 && largo < 11 ? { kind: 'largo', message: 'Debe tener al menos 11 caracteres.' } : undefined;
    });
    pattern(c.telefono, /^[2-9][0-9]{3}-[0-9]{4}$/, { message: 'Formato 8888-1234.' });
    email(c.correo, { message: 'Correo inválido.' });
  }, {
    submission: {
      action: async () => this.guardar(),
    },
  });

  ngOnInit() {
    this.cargar();
  }

  async cargar() {
    this.cargando.set(true);
    this.mensaje.set('');
    try {
      const r = await this.api.listar(0, 50, this.busqueda().trim());
      this.clientes.set(r.data);
      this.total.set(r.pagination.total);
    } catch (e) {
      this.mensaje.set(this.textoError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  buscar(evento: Event) {
    evento.preventDefault();
    this.cargar();
  }

  nuevo() {
    this.modelo.set({ ...VACIO });
    this.coordenadas.set(null);
    this.prepararFormulario('nuevo');
  }

  editar(c: Cliente) {
    this.modelo.set({
      cedula: c.cedula,
      nombre_completo: c.nombre_completo,
      telefono: c.telefono ?? '',
      correo: c.correo ?? '',
      direccion: c.direccion ?? '',
    });
    this.coordenadas.set(c.latitud !== null && c.longitud !== null ? { latitud: c.latitud, longitud: c.longitud } : null);
    this.prepararFormulario(c);
  }

  cancelar() {
    this.editando.set(null);
  }

  // Lee el GPS del teléfono y guarda las coordenadas en el formulario
  async capturarUbicacion() {
    this.ubicando.set(true);
    this.avisoGps.set('');
    try {
      this.coordenadas.set(await this.ubicacion.obtener());
      this.avisoGps.set('Ubicación capturada.');
    } catch (e) {
      const texto = (e as { message?: string }).message ?? '';
      this.avisoGps.set(texto.includes('permiso') ? texto : 'No se pudo obtener la ubicación. Revise que el GPS esté encendido.');
    } finally {
      this.ubicando.set(false);
    }
  }

  quitarUbicacion() {
    this.coordenadas.set(null);
    this.avisoGps.set('');
  }

  private prepararFormulario(estado: Cliente | 'nuevo') {
    this.frm().reset();
    this.mensaje.set('');
    this.exito.set('');
    this.avisoGps.set('');
    this.editando.set(estado);
  }

  private async guardar() {
    const m = this.modelo();
    const texto = (v: string) => (v.trim() === '' ? null : v.trim());
    const datos: Partial<Cliente> = {
      cedula: m.cedula.trim(),
      nombre_completo: m.nombre_completo.trim(),
      telefono: texto(m.telefono),
      correo: texto(m.correo),
      direccion: texto(m.direccion),
      latitud: this.coordenadas()?.latitud ?? null,
      longitud: this.coordenadas()?.longitud ?? null,
    };

    this.guardando.set(true);
    this.mensaje.set('');
    try {
      const actual = this.editando();
      if (actual && actual !== 'nuevo') {
        await this.api.actualizar(actual.id, datos);
        this.exito.set('Cliente actualizado.');
      } else {
        await this.api.crear(datos);
        this.exito.set('Cliente registrado.');
      }
      this.editando.set(null);
      await this.cargar();
    } catch (e) {
      this.mensaje.set(this.textoError(e));
    } finally {
      this.guardando.set(false);
    }
  }

  private textoError(e: unknown): string {
    const r = e as HttpErrorResponse;
    if (r.status === 403) return 'Su rol no tiene acceso a clientes.';
    if (r.error?.errores) return Object.values(r.error.errores).join(' ');
    if (r.error?.error) return r.error.error;
    return 'No se pudo completar la operación.';
  }
}
