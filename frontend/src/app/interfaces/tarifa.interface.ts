export interface MaterialTarifa {
  idTarifa: number;
  idMaterial: number;
  codigoMaterial: string;
  nombreMaterial: string;
  descripcion: string;
  requisitosAceptacion: string[];
  tarifaPorKg: number;
  moneda: string;
  pesoMinimoKg: number;
  vigenteDesde: string;
  activo: boolean;
}

export interface SimulacionResultado {
  material: string;
  pesoKg: number;
  tarifaPorKg: number;
  importeEstimado: number;
  notaTransparencia: string;
}

export interface ActualizarTarifaRequest {
  idTarifa: number;
  tarifaPorKg: number;
}
