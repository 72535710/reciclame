export type EstadoVisita = 'PROGRAMADA' | 'EN_CAMINO' | 'COMPLETADA' | 'CANCELADA';

export interface Visita {
  idVisita: number;
  idOferta: number;
  codigoOferta: string;
  idRecolector: number;
  nombreRecolector: string;
  fechaProgramada: string;
  franjaHoraria: string;
  estadoVisita: EstadoVisita;
  observacionesVisita?: string;
}

export interface ProgramarVisitaRequest {
  idOferta: number;
  idRecolector: number;
  fechaProgramada: string;
  franjaHoraria: string;
}
