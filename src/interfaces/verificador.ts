export interface LoginRequest {
  correo: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  nombre: string;
  cargo: string;
  trabajadorId: number;
}

export interface RutaResumen {
  idRuta: number;
  nombreRuta: string;
  fechaAsignacion: string;
  estado: string;
  totalNegocios: number;
  negociosCompletados: number;
  negociosPendientes: number;
}

export interface VisitaResumen {
  idVisita: number;
  idRuta: number;
  idNegocio: number;
  nombreNegocio: string;
  direccion: string;
  latitud: number;
  longitud: number;
  estadoVisita: string;
}

export interface NegocioFicha {
  idNegocio: number;
  nombre: string;
  direccion: string;
  telefono: string;
  categoria: string;
  fotoPortada1: string | null;
  fotoPortada2: string | null;
  fotoPortada3: string | null;
  urlsDocumentosKyc: string[];
}

export interface FinalizarVerificacionRequest {
  idVisita: number;
  idNegocio: number;
  aprobado: boolean;
  observaciones?: string;
  motivoRechazo?: string;
  datosFormularioJson?: string;
  urlsEvidencias: string[];
}
