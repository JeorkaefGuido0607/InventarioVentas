export interface LoginForm {
  username: string;
  password: string;
}
export interface LoginResponse {
  token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: number;
    username: string;
    nombre_completo: string;
    rol_id: number;
    rol: string;
  };
}



export interface Usuario {
  id: number;
  username: string;
  nombre_completo: string;
  correo: string;
  rol_id: number;
  rol: string;
  activo: boolean;
  creado_en: string;
}

export interface Rol {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface UsuariosResponse {
  data: Usuario[];
  pagination: {
    offset: number;
    limit: number;
    total: number;
  };
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  productos_count: number;
}

export interface CategoriasResponse {
  data: Categoria[];
  pagination: {
    offset: number;
    limit: number;
    total: number;
  };
}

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
  creado_en: string;
  stock_bajo: boolean;
}

export interface ProductosResponse {
  data: Producto[];
  pagination: {
    offset: number;
    limit: number;
    total: number;
  };
}

export interface Paginacion {
  offset: number;
  limit: number;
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
  creado_en: string;
}

export interface ClientesResponse {
  data: Cliente[];
  pagination: Paginacion;
}

export type MetodoPago = 'Efectivo' | 'Tarjeta' | 'SINPE Móvil' | 'Transferencia';

export const METODOS_PAGO: MetodoPago[] = ['Efectivo', 'Tarjeta', 'SINPE Móvil', 'Transferencia'];

export interface LineaVenta {
  id?: number;
  producto_id: number;
  codigo?: string;
  producto?: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface Venta {
  id: number;
  fecha: string;
  cliente_id: number | null;
  cliente_nombre: string | null;
  usuario_id: number;
  vendedor_nombre: string;
  metodo_pago: MetodoPago;
  subtotal: number;
  descuento: number;
  impuesto: number;
  total: number;
  estado: 'Completada' | 'Anulada';
  observaciones: string | null;
  detalle?: LineaVenta[];
}

export interface VentasResponse {
  data: Venta[];
  pagination: Paginacion;
}

export interface NuevaVenta {
  cliente_id?: number;
  metodo_pago: MetodoPago;
  descuento_porcentaje?: number;
  observaciones?: string;
  detalle: { producto_id: number; cantidad: number }[];
}

export interface Cotizacion {
  subtotal: number;
  descuento: number;
  impuesto: number;
  total: number;
}

export type TipoMovimiento = 'Entrada' | 'Salida' | 'Ajuste' | 'Venta' | 'Anulación';

export type TipoMovimientoManual = 'Entrada' | 'Salida' | 'Ajuste';

export interface Movimiento {
  id: number;
  fecha: string;
  producto_id: number;
  producto_codigo: string;
  producto_nombre: string;
  tipo: TipoMovimiento;
  cantidad: number;
  stock_anterior: number;
  stock_nuevo: number;
  motivo: string;
  venta_id: number | null;
  usuario_id: number | null;
  usuario_nombre: string | null;
}

export interface MovimientosResponse {
  data: Movimiento[];
  pagination: Paginacion;
}

export interface NuevoMovimiento {
  producto_id: number;
  tipo: TipoMovimientoManual;
  cantidad: number;
  motivo: string;
}

export interface ResumenVentas {
  cantidad: number;
  total: number;
  ticket_promedio: number;
}

export interface Dashboard {
  fecha: string;
  ventas_hoy: ResumenVentas;
  ventas_mes: ResumenVentas;
  ventas_ultimos_7_dias: { dia: string; cantidad: number; total: number }[];
  inventario: {
    productos_activos: number;
    productos_stock_bajo: number;
    valor_inventario: number;
  };
  clientes_registrados: number;
  top_productos_mes: { producto_id: number; nombre: string; unidades: number }[];
  ultimas_ventas: { id: number; fecha: string; cliente: string; total: number; estado: string }[];
}

export interface FiltrosReporte {
  desde?: string;
  hasta?: string;
  agrupar?: 'dia' | 'mes';
  limite?: number;
}

export interface ReporteVentasPeriodo {
  filtros: { desde: string; hasta: string; agrupar: 'dia' | 'mes' };
  resumen: { cantidad_ventas: number; total: number; ticket_promedio: number };
  data: { periodo: string; cantidad_ventas: number; monto_neto: number; impuesto: number; total: number }[];
}

export interface ReporteProductosVendidos {
  data: {
    producto_id: number;
    codigo: string;
    nombre: string;
    categoria: string;
    unidades_vendidas: number;
    ingresos: number;
    cantidad_ventas: number;
  }[];
}

export interface ReporteVentasCategoria {
  resumen: { ingresos: number };
  data: { categoria_id: number; categoria: string; unidades_vendidas: number; ingresos: number; porcentaje: number }[];
}

export interface ReporteVentasVendedor {
  data: {
    usuario_id: number;
    username: string;
    nombre_completo: string;
    cantidad_ventas: number;
    total: number;
    ticket_promedio: number;
  }[];
}

export interface ReporteMetodoPago {
  data: { metodo_pago: string; cantidad_ventas: number; total: number }[];
}

export interface ReporteInventario {
  resumen: { productos_stock_bajo: number; unidades: number; valor_costo: number; valor_venta: number };
  stock_bajo: {
    producto_id: number;
    codigo: string;
    nombre: string;
    categoria: string;
    proveedor: string | null;
    stock: number;
    stock_minimo: number;
    sugerido_reabastecer: number;
  }[];
  valorizacion: {
    categoria_id: number;
    categoria: string;
    productos: number;
    unidades: number;
    valor_costo: number;
    valor_venta: number;
    ganancia_potencial: number;
  }[];
}
