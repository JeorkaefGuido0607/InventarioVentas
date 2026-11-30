import { Component, computed, input, signal } from '@angular/core';
import { formatearColones } from '../../pipes/moneda-pipe';

export interface BarraDato {
  etiqueta: string;
  valor: number;
  // Texto extra que aparece en el tooltip (p. ej. "12 ventas")
  detalle?: string;
}

/**
 * Gráfico de barras de una sola serie, hecho con HTML y CSS.
 * - vertical: series en el tiempo (ventas por día o mes)
 * - horizontal: rankings (productos, categorías, vendedores)
 * Cada barra muestra un tooltip al pasar el mouse o al enfocarla con el teclado.
 */
@Component({
  selector: 'app-grafico-barras',
  templateUrl: './grafico-barras.html',
  styleUrl: './grafico-barras.css',
})
export class GraficoBarras {
  public readonly datos = input.required<BarraDato[]>();
  public readonly titulo = input.required<string>();
  public readonly orientacion = input<'vertical' | 'horizontal'>('vertical');
  public readonly formato = input<'moneda' | 'numero'>('moneda');

  protected readonly activa = signal<number | null>(null);

  protected readonly maximo = computed(() =>
    Math.max(0, ...this.datos().map(d => d.valor))
  );

  // Escala "redonda" para las líneas guía del eje vertical
  protected readonly escala = computed(() => {
    const max = this.maximo();
    if (max <= 0) return 1;
    const potencia = Math.pow(10, Math.floor(Math.log10(max)));
    const paso = [1, 2, 2.5, 5, 10].find(p => p * potencia * 4 >= max) ?? 10;
    return paso * potencia * 4;
  });

  protected readonly guias = computed(() => {
    const tope = this.escala();
    return [1, 0.75, 0.5, 0.25, 0].map(f => tope * f);
  });

  // Con muchas barras solo se rotulan algunas para que las etiquetas no se encimen
  protected readonly cadaCuanto = computed(() => Math.max(1, Math.ceil(this.datos().length / 10)));

  protected readonly resumen = computed(() => {
    const datos = this.datos();
    if (datos.length === 0) return `${this.titulo()}: sin datos.`;
    const mayor = datos.reduce((a, b) => (b.valor > a.valor ? b : a));
    return `${this.titulo()}. ${datos.length} barras. Valor más alto: ${mayor.etiqueta}, ${this.texto(mayor.valor)}.`;
  });

  protected porcentaje(valor: number, base: number): number {
    return base > 0 ? Math.max(0, (valor / base) * 100) : 0;
  }

  protected texto(valor: number): string {
    return this.formato() === 'moneda'
      ? formatearColones(valor)
      : new Intl.NumberFormat('es-CR').format(valor);
  }

  // Etiqueta corta para el eje: 25 000 -> "25 k", 1 500 000 -> "1,5 M"
  protected textoEje(valor: number): string {
    const numero = new Intl.NumberFormat('es-CR', { maximumFractionDigits: 1 });
    const prefijo = this.formato() === 'moneda' ? '₡' : '';
    if (valor >= 1_000_000) return `${prefijo}${numero.format(valor / 1_000_000)} M`;
    if (valor >= 1_000) return `${prefijo}${numero.format(valor / 1_000)} k`;
    return `${prefijo}${numero.format(valor)}`;
  }
}
