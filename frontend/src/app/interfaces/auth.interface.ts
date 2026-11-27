import { RolUsuario } from './persona.interface';

export interface LoginRequest {
  correo: string;
  password: string;
}

export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  idPersona: number;
  rol: RolUsuario;
  nombreCompleto: string;
  idRecolector: number | null;
}

export interface RegistrarCiudadanoRequest {
  rol: 'CIUDADANO';
  nombres: string;
  apellidos: string;
  documentoIdentidad: string;
  telefono: string;
  correo: string;
  password: string;
}
