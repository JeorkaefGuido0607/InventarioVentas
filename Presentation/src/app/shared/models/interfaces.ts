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
