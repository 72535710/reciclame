import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { OperacionService } from '../../../services/operacion.service';
import { PersonaService } from '../../../services/persona.service';
import { TarifaService } from '../../../services/tarifa.service';
import { MaterialTarifa } from '../../../interfaces/tarifa.interface';
import { MetodoPago } from '../../../interfaces/pago.interface';
import { RecolectorResumen } from '../../../interfaces/persona.interface';
import { MapaUbicacion } from '../../shared/mapa-ubicacion/mapa-ubicacion';
import { Oferta } from '../../../interfaces/oferta.interface';

type TabAdmin = 'OFERTAS' | 'TARIFAS' | 'PAGOS' | 'HISTORIAL';

@Component({
  selector: 'app-panel-administrador',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MapaUbicacion],
  templateUrl: './administrador.html',
  styleUrl: './administrador.css',
})
export class PanelAdministrador implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly operacionService = inject(OperacionService);
  private readonly personaService = inject(PersonaService);
  private readonly tarifaService = inject(TarifaService);

  readonly tabActiva = signal<TabAdmin>('OFERTAS');
  readonly mensajeAdmin = signal<string | null>(null);
  readonly errorMensaje = signal<string | null>(null);
  readonly cargando = signal<boolean>(true);
  readonly procesando = signal<boolean>(false);

  readonly tarifas = signal<MaterialTarifa[]>([]);
  readonly recolectores = signal<RecolectorResumen[]>([]);
  readonly ofertaEnMapa = signal<Oferta | null>(null);
  readonly ofertaParaProgramar = signal<Oferta | null>(null);

  readonly resumen = this.operacionService.resumenAdmin;
  readonly ofertas = this.operacionService.ofertas;
  readonly pagos = this.operacionService.pagos;

  readonly formularioVisita = this.fb.nonNullable.group({
    idRecolector: [1, [Validators.required]],
    fechaProgramada: ['2026-12-01', [Validators.required]],
    franjaHoraria: ['09:00 - 12:00', [Validators.required]],
  });

  readonly formularioTarifa = this.fb.nonNullable.group({
    idTarifa: [1, [Validators.required]],
    tarifaPorKg: [1.8, [Validators.required, Validators.min(0.1), Validators.max(100)]],
  });

  readonly formularioPago = this.fb.nonNullable.group({
    metodoPago: ['YAPE_PLIN' as MetodoPago, [Validators.required]],
    referenciaPago: ['OP-990125', [Validators.required, Validators.minLength(4)]],
  });

  readonly recoleccionesPendientesPago = computed(() => {
    const pagadas = new Set(this.operacionService.pagos().map((p) => p.idRecoleccion));
    const ofertasMap = new Map(this.operacionService.ofertas().map((o) => [o.idOferta, o]));
    return this.operacionService
      .recolecciones()
      .filter((r) => !pagadas.has(r.idRecoleccion))
      .map((rec) => ({
        recoleccion: rec,
        oferta: ofertasMap.get(rec.idOferta) ?? null,
      }));
  });

  readonly historialOperaciones = computed(() => {
    const ofertasMap = new Map(this.operacionService.ofertas().map((o) => [o.idOferta, o]));
    const pagosMap = new Map(this.operacionService.pagos().map((p) => [p.idRecoleccion, p]));
    return this.operacionService.recolecciones().map((rec) => ({
      recoleccion: rec,
      oferta: ofertasMap.get(rec.idOferta) ?? null,
      pago: pagosMap.get(rec.idRecoleccion) ?? null,
    }));
  });

  ngOnInit(): void {
    forkJoin({
      tarifas: this.tarifaService.obtenerTarifasVigentes(),
      recolectores: this.personaService.obtenerRecolectoresDisponibles(),
      ofertas: this.operacionService.cargarOfertas(),
      visitas: this.operacionService.cargarVisitas(),
      recolecciones: this.operacionService.cargarRecolecciones(),
      pagos: this.operacionService.cargarPagos(),
    }).subscribe({
      next: ({ tarifas, recolectores }) => {
        this.tarifas.set(tarifas);
        this.recolectores.set(recolectores);
        if (recolectores.length > 0) {
          this.formularioVisita.patchValue({ idRecolector: recolectores[0].idRecolector });
        }
        this.cargando.set(false);
      },
      error: (err: Error) => {
        this.errorMensaje.set(err.message);
        this.cargando.set(false);
      },
    });
  }

  cambiarTab(tab: TabAdmin): void {
    this.tabActiva.set(tab);
    this.mensajeAdmin.set(null);
    this.errorMensaje.set(null);
  }

  aceptarOferta(oferta: Oferta): void {
    if (this.procesando()) {
      return;
    }
    this.procesando.set(true);
    this.errorMensaje.set(null);

    this.operacionService
      .actualizarEstadoOferta({
        idOferta: oferta.idOferta,
        estado: 'ACEPTADA',
        observacionRevision: 'Aprobada para programación de visita.',
      })
      .subscribe({
        next: (actualizada) => {
          this.procesando.set(false);
          this.ofertaParaProgramar.set(actualizada);
          this.formularioVisita.patchValue({
            fechaProgramada: actualizada.fechaPreferida,
            franjaHoraria: actualizada.horarioPreferido,
          });
          this.mensajeAdmin.set(
            `Oferta ${actualizada.codigoOferta} aceptada. Ahora puedes programar su visita.`,
          );
        },
        error: (err: Error) => {
          this.procesando.set(false);
          this.errorMensaje.set(err.message);
        },
      });
  }

  rechazarOferta(oferta: Oferta): void {
    if (this.procesando()) {
      return;
    }
    this.procesando.set(true);
    this.errorMensaje.set(null);

    this.operacionService
      .actualizarEstadoOferta({
        idOferta: oferta.idOferta,
        estado: 'RECHAZADA',
        observacionRevision: 'No cumple requisitos mínimos de cobertura o lote.',
      })
      .subscribe({
        next: (actualizada) => {
          this.procesando.set(false);
          if (this.ofertaParaProgramar()?.idOferta === actualizada.idOferta) {
            this.ofertaParaProgramar.set(null);
          }
          this.mensajeAdmin.set(`Oferta ${actualizada.codigoOferta} rechazada.`);
        },
        error: (err: Error) => {
          this.procesando.set(false);
          this.errorMensaje.set(err.message);
        },
      });
  }

  seleccionarParaProgramar(oferta: Oferta): void {
    this.ofertaParaProgramar.set(oferta);
    this.formularioVisita.patchValue({
      fechaProgramada: oferta.fechaPreferida,
      franjaHoraria: oferta.horarioPreferido,
    });
  }

  programarVisita(): void {
    const oferta = this.ofertaParaProgramar();
    if (!oferta || this.formularioVisita.invalid || this.procesando()) {
      return;
    }
    this.procesando.set(true);
    this.errorMensaje.set(null);

    const v = this.formularioVisita.getRawValue();
    this.operacionService
      .programarVisita({
        idOferta: oferta.idOferta,
        idRecolector: Number(v.idRecolector),
        fechaProgramada: v.fechaProgramada,
        franjaHoraria: v.franjaHoraria,
      })
      .subscribe({
        next: (visita) => {
          this.procesando.set(false);
          this.mensajeAdmin.set(
            `Visita programada para ${oferta.codigoOferta} con ${visita.nombreRecolector}.`,
          );
          this.ofertaParaProgramar.set(null);
        },
        error: (err: Error) => {
          this.procesando.set(false);
          this.errorMensaje.set(err.message);
        },
      });
  }

  actualizarTarifa(): void {
    if (this.formularioTarifa.invalid || this.procesando()) {
      this.formularioTarifa.markAllAsTouched();
      return;
    }
    this.procesando.set(true);
    this.errorMensaje.set(null);

    const v = this.formularioTarifa.getRawValue();
    this.tarifaService
      .actualizarTarifa({
        idTarifa: Number(v.idTarifa),
        tarifaPorKg: Number(v.tarifaPorKg),
      })
      .subscribe({
        next: (actualizada) => {
          this.procesando.set(false);
          if (actualizada) {
            this.tarifas.update((lista) =>
              lista.map((t) => (t.idTarifa === actualizada.idTarifa ? actualizada : t)),
            );
            this.mensajeAdmin.set(
              `Tarifa de ${actualizada.nombreMaterial} actualizada a ${actualizada.moneda} ${actualizada.tarifaPorKg.toFixed(2)} / kg (las operaciones históricas no se alteran).`,
            );
          }
        },
        error: (err: Error) => {
          this.procesando.set(false);
          this.errorMensaje.set(err.message);
        },
      });
  }

  registrarPago(idRecoleccion: number): void {
    if (this.formularioPago.invalid || this.procesando()) {
      this.formularioPago.markAllAsTouched();
      return;
    }
    this.procesando.set(true);
    this.errorMensaje.set(null);

    const v = this.formularioPago.getRawValue();
    this.operacionService
      .registrarPago({
        idRecoleccion,
        metodoPago: v.metodoPago,
        referenciaPago: v.referenciaPago,
      })
      .subscribe({
        next: (pago) => {
          this.procesando.set(false);
          this.mensajeAdmin.set(
            `Pago de ${pago.moneda} ${pago.montoPagado.toFixed(2)} registrado en SQL Server para ${pago.codigoOferta}.`,
          );
        },
        error: (err: Error) => {
          this.procesando.set(false);
          this.errorMensaje.set(err.message);
        },
      });
  }
}
