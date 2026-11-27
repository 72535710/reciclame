import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { Persona, RecolectorResumen } from '../interfaces/persona.interface';

const MOCK_RECOLECTORES: RecolectorResumen[] = [
  {
    idRecolector: 1,
    idPersona: 2,
    nombreCompleto: 'Diego Vargas Quispe',
    telefono: '965432198',
    zonaAsignada: 'Zona Centro / Norte',
    vehiculo: 'Furgón Ecológico ECO-102',
    disponible: true,
  },
];

@Injectable({
  providedIn: 'root',
})
export class PersonaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/personas`;

  obtenerRecolectoresDisponibles(): Observable<RecolectorResumen[]> {
    if (environment.useMockData) {
      return of(MOCK_RECOLECTORES);
    }
    return this.http.get<RecolectorResumen[]>(`${this.apiUrl}/recolectores`);
  }

  obtenerPersonaPorId(idPersona: number): Observable<Persona> {
    return this.http.get<Persona>(`${this.apiUrl}/${idPersona}`);
  }
}
