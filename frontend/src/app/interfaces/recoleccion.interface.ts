export interface Recoleccion {
  idRecoleccion: number;
  idVisita: number;
  idOferta: number;
  codigoOferta: string;
  idMaterial: number;
  nombreMaterial: string;
  pesoEstimadoKg: number;
  pesoRealKg: number;
  idTarifaAplicada: number;
  tarifaAplicadaPorKg: number;
  importeCalculado: number;
  moneda: string;
  observacionesRecolector: string;
  fechaPesaje: string;
}

export interface RegistrarPesajeRequest {
  idVisita: number;
  pesoRealKg: number;
  observacionesRecolector: string;
  nuevoEstadoVisita: 'COMPLETADA';
}
