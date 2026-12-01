import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Venta } from '../../shared/models/interfaces';
import { MonedaPipe } from '../../shared/pipes/moneda-pipe';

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
