export type EstadoOferta =
  | 'REGISTRADA'
  | 'EN_REVISION'
  | 'ACEPTADA'
  | 'RECHAZADA'
  | 'PROGRAMADA'
  | 'VISITADA'
  | 'PAGADA'
  | 'FINALIZADA';

export interface Oferta {
  idOferta: number;
  codigoOferta: string;
  idCiudadano: number;
  nombreCiudadano: string;
  telefonoCiudadano: string;
  idMaterial: number;
  nombreMaterial: string;
  pesoEstimadoKg: number;
  idDireccion: number;
  direccionTexto: string;
  referenciaDireccion: string;
  distrito: string;
  latitud: number;
  longitud: number;
  fechaPreferida: string;
  horarioPreferido: string;
  estado: EstadoOferta;
  observacionRevision?: string;
  fechaRegistro: string;
}

export interface RegistrarOfertaRequest {
  idCiudadano: number;
  idMaterial: number;
  pesoEstimadoKg: number;
  direccionTexto: string;
  referenciaDireccion: string;
  distrito: string;
  latitud: number;
  longitud: number;
  fechaPreferida: string;
  horarioPreferido: string;
}

export interface ActualizarEstadoOfertaRequest {
  idOferta: number;
  estado: 'ACEPTADA' | 'RECHAZADA';
  observacionRevision?: string;
}
