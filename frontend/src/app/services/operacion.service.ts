import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ActualizarEstadoOfertaRequest,
  Oferta,
  RegistrarOfertaRequest,
} from '../interfaces/oferta.interface';
import { EstadoVisita, ProgramarVisitaRequest, Visita } from '../interfaces/visita.interface';
import { Recoleccion, RegistrarPesajeRequest } from '../interfaces/recoleccion.interface';
import { Pago, RegistrarPagoRequest } from '../interfaces/pago.interface';
import { TarifaService } from './tarifa.service';

@Injectable({
  providedIn: 'root',
})
export class OperacionService {
  private readonly http = inject(HttpClient);
  private readonly tarifaService = inject(TarifaService);
  private readonly apiUrl = environment.apiUrl;

  private readonly ofertasState = signal<Oferta[]>([]);
  private readonly visitasState = signal<Visita[]>([]);
  private readonly recoleccionesState = signal<Recoleccion[]>([]);
  private readonly pagosState = signal<Pago[]>([]);

  readonly ofertas = this.ofertasState.asReadonly();
  readonly visitas = this.visitasState.asReadonly();
  readonly recolecciones = this.recoleccionesState.asReadonly();
  readonly pagos = this.pagosState.asReadonly();

  readonly resumenAdmin = computed(() => {
    const ofertas = this.ofertasState();
    const visitas = this.visitasState();
    const recolecciones = this.recoleccionesState();
    const pagos = this.pagosState();

    const solicitudesPendientes = ofertas.filter(
      (o) => o.estado === 'REGISTRADA' || o.estado === 'EN_REVISION',
    ).length;
    const visitasProgramadas = visitas.filter(
      (v) => v.estadoVisita === 'PROGRAMADA' || v.estadoVisita === 'EN_CAMINO',
    ).length;
    const kilogramosComprados = recolecciones.reduce((acc, r) => acc + r.pesoRealKg, 0);
    const dineroPagado = pagos.reduce((acc, p) => acc + p.montoPagado, 0);

    return {
      totalOfertas: ofertas.length,
      solicitudesPendientes,
      visitasProgramadas,
      kilogramosComprados: Math.round(kilogramosComprados * 100) / 100,
      dineroPagado: Math.round(dineroPagado * 100) / 100,
    };
  });

  cargarOfertas(): Observable<Oferta[]> {
    if (environment.useMockData) {
      return of(this.ofertasState());
    }
    return this.http
      .get<Oferta[]>(`${this.apiUrl}/ofertas`)
      .pipe(tap((lista) => this.ofertasState.set(lista)));
  }

  cargarVisitas(): Observable<Visita[]> {
    if (environment.useMockData) {
      return of(this.visitasState());
    }
    return this.http
      .get<Visita[]>(`${this.apiUrl}/visitas`)
      .pipe(tap((lista) => this.visitasState.set(lista)));
  }

  cargarRecolecciones(): Observable<Recoleccion[]> {
    if (environment.useMockData) {
      return of(this.recoleccionesState());
    }
    return this.http
      .get<Recoleccion[]>(`${this.apiUrl}/recolecciones`)
      .pipe(tap((lista) => this.recoleccionesState.set(lista)));
  }

  cargarPagos(): Observable<Pago[]> {
    if (environment.useMockData) {
      return of(this.pagosState());
    }
    return this.http
      .get<Pago[]>(`${this.apiUrl}/pagos`)
      .pipe(tap((lista) => this.pagosState.set(lista)));
  }

  registrarOferta(req: RegistrarOfertaRequest): Observable<Oferta> {
    return this.http.post<Oferta>(`${this.apiUrl}/ofertas`, req).pipe(
      tap((creada) => {
        this.ofertasState.update((lista) => [creada, ...lista]);
      }),
    );
  }

  actualizarEstadoOferta(req: ActualizarEstadoOfertaRequest): Observable<Oferta> {
    return this.http
      .patch<Oferta>(`${this.apiUrl}/ofertas/${req.idOferta}/estado`, {
        estado: req.estado,
        observacionRevision: req.observacionRevision,
      })
      .pipe(
        tap((actualizada) => {
          this.ofertasState.update((lista) =>
            lista.map((o) => (o.idOferta === actualizada.idOferta ? actualizada : o)),
          );
        }),
      );
  }

  programarVisita(req: ProgramarVisitaRequest): Observable<Visita> {
    return this.http.post<Visita>(`${this.apiUrl}/visitas`, req).pipe(
      tap((visita) => {
        this.visitasState.update((lista) => [visita, ...lista]);
        this.ofertasState.update((lista) =>
          lista.map((o) => (o.idOferta === visita.idOferta ? { ...o, estado: 'PROGRAMADA' } : o)),
        );
      }),
    );
  }

  actualizarEstadoVisita(idVisita: number, estadoVisita: EstadoVisita): Observable<Visita> {
    return this.http
      .patch<Visita>(`${this.apiUrl}/visitas/${idVisita}/estado`, { estadoVisita })
      .pipe(
        tap((actualizada) => {
          this.visitasState.update((lista) =>
            lista.map((v) => (v.idVisita === actualizada.idVisita ? actualizada : v)),
          );
        }),
      );
  }

  registrarPesaje(req: RegistrarPesajeRequest): Observable<Recoleccion> {
    return this.http
      .post<Recoleccion>(`${this.apiUrl}/recolecciones`, {
        idVisita: req.idVisita,
        pesoRealKg: req.pesoRealKg,
        observacionesRecolector: req.observacionesRecolector,
      })
      .pipe(
        tap((recoleccion) => {
          this.recoleccionesState.update((lista) => [recoleccion, ...lista]);
          this.visitasState.update((lista) =>
            lista.map((v) =>
              v.idVisita === recoleccion.idVisita
                ? {
                    ...v,
                    estadoVisita: 'COMPLETADA',
                    observacionesVisita: recoleccion.observacionesRecolector,
                  }
                : v,
            ),
          );
          this.ofertasState.update((lista) =>
            lista.map((o) =>
              o.idOferta === recoleccion.idOferta ? { ...o, estado: 'VISITADA' } : o,
            ),
          );
        }),
      );
  }

  registrarPago(req: RegistrarPagoRequest): Observable<Pago> {
    return this.http.post<Pago>(`${this.apiUrl}/pagos`, req).pipe(
      tap((pago) => {
        this.pagosState.update((lista) => [pago, ...lista]);
        this.ofertasState.update((lista) =>
          lista.map((o) => (o.idOferta === pago.idOferta ? { ...o, estado: 'FINALIZADA' } : o)),
        );
      }),
    );
  }

  calcularImporteEstimado(pesoKg: number, idMaterial: number): number {
    const tarifa = this.tarifaService.obtenerTarifaPorMaterial(idMaterial);
    return tarifa ? this.tarifaService.calcularImporte(pesoKg, tarifa.tarifaPorKg) : 0;
  }
}
