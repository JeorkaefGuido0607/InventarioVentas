export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  categoria_id: number;
  categoria_nombre: string;
  proveedor_id: number | null;
  proveedor_nombre: string | null;
  precio_compra: number;
  precio_venta: number;
  stock: number;
  stock_minimo: number;
  imagen_url: string | null;
  activo: boolean;
  stock_bajo: boolean;
}

export interface Paginado<T> {
  data: T[];
  pagination: { offset: number; limit: number; total: number };
}

export type MetodoPago = 'Efectivo' | 'Tarjeta' | 'SINPE Móvil' | 'Transferencia';

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export interface LineaVenta {
  producto_id: number;
  codigo: string;
  producto: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface Cotizacion {
  metodo_pago: string;
  descuento_porcentaje: number;
  iva_porcentaje: number;
  detalle: LineaVenta[];
  subtotal: number;
  descuento: number;
  impuesto: number;
  total: number;
}

export interface Cliente {
  id: number;
  cedula: string;
  nombre_completo: string;
  telefono: string | null;
  correo: string | null;
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
}

export interface VentaCreada {
  id: number;
  total: number;
}