import { Pipe, PipeTransform } from '@angular/core';

const formato = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatearColones(valor: number | null | undefined): string {
  return formato.format(Number(valor ?? 0));
}

// Muestra un monto en colones costarricenses: {{ total | moneda }}
@Pipe({ name: 'moneda' })
export class MonedaPipe implements PipeTransform {
  transform(valor: number | null | undefined): string {
    return formatearColones(valor);
  }
}
