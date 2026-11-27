import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ActualizarTarifaRequest, MaterialTarifa } from '../interfaces/tarifa.interface';

const MOCK_TARIFAS: MaterialTarifa[] = [
  {
    idTarifa: 1,
    idMaterial: 1,
    codigoMaterial: 'PET-TRANSPARENTE',
    nombreMaterial: 'Botellas PET Transparente',
    descripcion: 'Botellas de agua, gaseosa o bebidas sin colorante, limpias y sin líquido.',
    requisitosAceptacion: [
      'Vacías y enjuagadas brevemente',
      'Sin restos de aceite o químicos',
      'Preferiblemente aplastadas para optimizar espacio',
    ],
    tarifaPorKg: 1.8,
    moneda: 'S/',
    pesoMinimoKg: 3,
    vigenteDesde: '2026-11-01',
    activo: true,
  },
  {
    idTarifa: 2,
    idMaterial: 2,
    codigoMaterial: 'PET-COLOR',
    nombreMaterial: 'Botellas PET de Color',
    descripcion: 'Botellas plásticas verdes, azules o ámbar de bebidas y refrescos.',
    requisitosAceptacion: [
      'Sin contenido líquido',
      'Separadas de plásticos de un solo uso no PET',
      'Sin etiquetas metálicas adheridas',
    ],
    tarifaPorKg: 1.4,
    moneda: 'S/',
    pesoMinimoKg: 3,
    vigenteDesde: '2026-11-01',
    activo: true,
  },
  {
    idTarifa: 3,
    idMaterial: 3,
    codigoMaterial: 'HDPE-ENVASES',
    nombreMaterial: 'Envases HDPE (Polietileno)',
    descripcion: 'Botellas rígidas de yogurt, leche, detergente líquido o champú.',
    requisitosAceptacion: [
      'Enjuagadas y escurridas',
      'Con tapa retirada o separada',
      'Sin residuos espesos en el interior',
    ],
    tarifaPorKg: 1.5,
    moneda: 'S/',
    pesoMinimoKg: 3,
    vigenteDesde: '2026-11-01',
    activo: true,
  },
  {
    idTarifa: 4,
    idMaterial: 4,
    codigoMaterial: 'PET-COMPACTADO',
    nombreMaterial: 'PET Transparente Compactado',
    descripcion: 'Lotes de botellas PET cristalinas previamente aplastadas y embolsadas.',
    requisitosAceptacion: [
      'Aplastadas en más del 80% del lote',
      'Libres de tapas y humedad interna',
      'Peso mínimo de lote de 10 kg',
    ],
    tarifaPorKg: 2.1,
    moneda: 'S/',
    pesoMinimoKg: 10,
    vigenteDesde: '2026-11-01',
    activo: true,
  },
];

@Injectable({
  providedIn: 'root',
})
export class TarifaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/tarifas`;
  private readonly tarifasSubject = new BehaviorSubject<MaterialTarifa[]>(
    environment.useMockData ? MOCK_TARIFAS.map((item) => ({ ...item })) : [],
  );

  obtenerTarifasVigentes(): Observable<MaterialTarifa[]> {
    if (environment.useMockData) {
      return this.tarifasSubject
        .asObservable()
        .pipe(map((lista) => lista.filter((tarifa) => tarifa.activo)));
    }
    return this.http.get<MaterialTarifa[]>(this.apiUrl).pipe(
      tap((tarifas) => this.tarifasSubject.next(tarifas)),
    );
  }

  obtenerTarifaPorMaterial(idMaterial: number): MaterialTarifa | undefined {
    return this.tarifasSubject.value.find(
      (tarifa) => tarifa.idMaterial === idMaterial && tarifa.activo,
    );
  }

  actualizarTarifa(payload: ActualizarTarifaRequest): Observable<MaterialTarifa | null> {
    if (payload.tarifaPorKg <= 0 || !Number.isFinite(payload.tarifaPorKg)) {
      return of(null);
    }

    if (environment.useMockData) {
      const fechaHoy = new Date().toISOString().slice(0, 10);
      let actualizada: MaterialTarifa | null = null;
      const listaNueva = this.tarifasSubject.value.map((tarifa) => {
        if (tarifa.idTarifa === payload.idTarifa) {
          actualizada = {
            ...tarifa,
            tarifaPorKg: Math.round(payload.tarifaPorKg * 100) / 100,
            vigenteDesde: fechaHoy,
          };
          return actualizada;
        }
        return tarifa;
      });
      this.tarifasSubject.next(listaNueva);
      return of(actualizada);
    }

    return this.http
      .put<MaterialTarifa>(`${this.apiUrl}/${payload.idTarifa}`, {
        tarifaPorKg: payload.tarifaPorKg,
      })
      .pipe(
        tap((actualizada) => {
          const lista = this.tarifasSubject.value.map((t) =>
            t.idTarifa === actualizada.idTarifa ? actualizada : t,
          );
          this.tarifasSubject.next(lista);
        }),
      );
  }

  calcularImporte(pesoKg: number, tarifaPorKg: number): number {
    if (!Number.isFinite(pesoKg) || !Number.isFinite(tarifaPorKg)) {
      return 0;
    }
    if (pesoKg <= 0 || tarifaPorKg <= 0) {
      return 0;
    }
    return Math.round(pesoKg * tarifaPorKg * 100) / 100;
  }
}
