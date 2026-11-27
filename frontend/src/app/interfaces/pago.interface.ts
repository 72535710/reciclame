export type EstadoPago = 'PENDIENTE' | 'PAGADO';
export type MetodoPago = 'EFECTIVO' | 'TRANSFERENCIA' | 'YAPE_PLIN';

export interface Pago {
  idPago: number;
  idRecoleccion: number;
  idOferta: number;
  codigoOferta: string;
  nombreCiudadano: string;
  montoPagado: number;
  moneda: string;
  metodoPago: MetodoPago;
  referenciaPago: string;
  estadoPago: EstadoPago;
  fechaPago: string;
}

export interface RegistrarPagoRequest {
  idRecoleccion: number;
  metodoPago: MetodoPago;
  referenciaPago: string;
}
