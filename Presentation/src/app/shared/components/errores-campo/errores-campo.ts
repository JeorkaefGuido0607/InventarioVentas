import { Component, input } from '@angular/core';
import { FieldState } from '@angular/forms/signals';

/**
 * Muestra los mensajes de validación de un campo de Signal Forms
 * cuando el usuario ya lo tocó. El id permite enlazarlo con aria-describedby.
 */
@Component({
  selector: 'app-errores-campo',
  template: `
    @if (campo().touched() && campo().invalid()) {
      <span class="error" [id]="idError()" role="alert">
        @for (error of campo().errors(); track error.kind) {
          {{ error.message }}
        }
      </span>
    }
  `,
  styles: `
    .error {
      color: #b3261e;
      font-size: 12px;
    }
  `,
})
export class ErroresCampo {
  public readonly campo = input.required<FieldState<unknown>>();
  public readonly idError = input.required<string>();
}
