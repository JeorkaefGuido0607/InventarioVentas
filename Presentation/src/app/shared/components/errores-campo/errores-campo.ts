import { Component, input } from '@angular/core';
import { FieldState } from '@angular/forms/signals';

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
