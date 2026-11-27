export type RolUsuario = 'CIUDADANO' | 'RECOLECTOR' | 'ADMINISTRADOR';

export interface Persona {
  idPersona: number;
  nombres: string;
  apellidos: string;
  documentoIdentidad: string;
  telefono: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
}

export interface RecolectorResumen {
  idRecolector: number;
  idPersona: number;
  nombreCompleto: string;
  telefono: string;
  zonaAsignada: string;
  vehiculo: string;
  disponible: boolean;
}
