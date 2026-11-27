import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ConsultaContactoRequest,
  ConsultaContactoResponse,
} from '../interfaces/contacto.interface';

@Injectable({
  providedIn: 'root',
})
export class ContactoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/contacto`;

  /**
   * Envía una consulta o solicitud de información desde el formulario público.
   * En etapa 1 opera en modo simulado respetando el contrato de salida de la API.
   */
  enviarConsulta(payload: ConsultaContactoRequest): Observable<ConsultaContactoResponse> {
    if (environment.useMockData) {
      const codigo = `REC-${Math.floor(100000 + Math.random() * 900000)}`;
      return of({
        codigoSeguimiento: codigo,
        mensaje: `Consulta recibida correctamente para ${payload.nombreCompleto}.`,
        fechaRegistro: new Date().toISOString(),
      });
    }
    return this.http.post<ConsultaContactoResponse>(this.apiUrl, payload);
  }
}
