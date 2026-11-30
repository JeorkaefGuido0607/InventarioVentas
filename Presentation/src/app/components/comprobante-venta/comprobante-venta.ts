import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Venta } from '../../shared/models/interfaces';
import { MonedaPipe } from '../../shared/pipes/moneda-pipe';

// Detalle de una venta con formato de factura (se usa en el historial y al registrar)
@Component({
  imports: [DatePipe, MonedaPipe],
  selector: 'app-comprobante-venta',
  templateUrl: './comprobante-venta.html',
  styleUrl: './comprobante-venta.css',
})
export class ComprobanteVenta {
  public readonly venta = input.required<Venta>();

  public imprimir(): void {
    window.print();
  }
}
