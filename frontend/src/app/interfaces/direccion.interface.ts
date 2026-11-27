export interface CoordenadasMapa {
  latitud: number;
  longitud: number;
}

export interface Direccion {
  idDireccion: number;
  idPersona: number;
  direccionTexto: string;
  referencia: string;
  distrito: string;
  latitud: number;
  longitud: number;
}

export interface RegistrarDireccionRequest {
  direccionTexto: string;
  referencia: string;
  distrito: string;
  latitud: number;
  longitud: number;
}
