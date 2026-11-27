export type TipoConsultaContacto = 'CIUDADANO' | 'ORGANIZACION' | 'SOPORTE';

export interface ConsultaContactoRequest {
  nombreCompleto: string;
  correo: string;
  telefono: string;
  tipoConsulta: TipoConsultaContacto;
  mensaje: string;
}

export interface ConsultaContactoResponse {
  codigoSeguimiento: string;
  mensaje: string;
  fechaRegistro: string;
}
