import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { OperacionService } from '../../../services/operacion.service';
import { TarifaService } from '../../../services/tarifa.service';
import { AuthService } from '../../../services/auth.service';
import { MapaUbicacion } from '../../shared/mapa-ubicacion/mapa-ubicacion';
import { EstadoVisita } from '../../../interfaces/visita.interface';

@Component({
  selector: 'app-panel-recolector',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MapaUbicacion],
  templateUrl: './recolector.html',
  styleUrl: './recolector.css',
})
export class PanelRecolector implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly operacionService = inject(OperacionService);
  private readonly tarifaService = inject(TarifaService);
  private readonly authService = inject(AuthService);

  readonly sesion = this.authService.sesion;
  readonly visitaSeleccionadaId = signal<number | null>(null);
  readonly mensajeOperacion = signal<string | null>(null);
  readonly errorMensaje = signal<string | null>(null);
  readonly cargando = signal<boolean>(true);
  readonly enviando = signal<boolean>(false);
  readonly pesoRealIngresado = signal<number>(0);

  readonly formularioPesaje = this.fb.nonNullable.group({
    pesoRealKg: [0, [Validators.required, Validators.min(0.1), Validators.max(5000)]],
    observacionesRecolector: ['', [Validators.required, Validators.minLength(5)]],
  });

  constructor() {
    this.formularioPesaje.controls.pesoRealKg.valueChanges.subscribe((value) => {
      this.pesoRealIngresado.set(Number(value));
    });
  }

  readonly misVisitas = computed(() => {
    const ofertasMap = new Map(this.operacionService.ofertas().map((o) => [o.idOferta, o]));
    return this.operacionService.visitas().map((visita) => ({
      visita,
      oferta: ofertasMap.get(visita.idOferta) ?? null,
    }));
  });

  readonly visitasPendientes = computed(() =>
    this.misVisitas().filter(
      (item) =>
        item.visita.estadoVisita === 'PROGRAMADA' || item.visita.estadoVisita === 'EN_CAMINO',
    ),
  );

  readonly detalleActivo = computed(() => {
    const id = this.visitaSeleccionadaId();
    if (id !== null) {
      return this.misVisitas().find((item) => item.visita.idVisita === id) ?? null;
    }
    return this.visitasPendientes()[0] ?? this.misVisitas()[0] ?? null;
  });

  readonly tarifaAplicable = computed(() => {
    const oferta = this.detalleActivo()?.oferta;
    if (!oferta) {
      return null;
    }
    return this.tarifaService.obtenerTarifaPorMaterial(oferta.idMaterial) ?? null;
  });

  readonly importeCalculado = computed(() => {
    const tarifa = this.tarifaAplicable();
    const peso = this.pesoRealIngresado();
    if (!tarifa || peso <= 0) {
      return 0;
    }
    return this.tarifaService.calcularImporte(peso, tarifa.tarifaPorKg);
  });

  readonly historialCompras = computed(() => {
    const misVisitasIds = new Set(this.misVisitas().map((item) => item.visita.idVisita));
    return this.operacionService.recolecciones().filter((r) => misVisitasIds.has(r.idVisita));
  });

  readonly estadisticas = computed(() => {
    const pendientes = this.visitasPendientes().length;
    const completadas = this.misVisitas().filter(
      (item) => item.visita.estadoVisita === 'COMPLETADA',
    ).length;
    const kgRecolectados = this.historialCompras().reduce((acc, r) => acc + r.pesoRealKg, 0);
    return {
      pendientes,
      completadas,
      kgRecolectados: Math.round(kgRecolectados * 100) / 100,
    };
  });

  ngOnInit(): void {
    forkJoin({
      tarifas: this.tarifaService.obtenerTarifasVigentes(),
      visitas: this.operacionService.cargarVisitas(),
      ofertas: this.operacionService.cargarOfertas(),
      recolecciones: this.operacionService.cargarRecolecciones(),
    }).subscribe({
      next: () => {
        this.cargando.set(false);
      },
      error: (err: Error) => {
        this.errorMensaje.set(err.message);
        this.cargando.set(false);
      },
    });
  }

  seleccionarVisita(idVisita: number): void {
    this.visitaSeleccionadaId.set(idVisita);
    this.mensajeOperacion.set(null);
    this.errorMensaje.set(null);
    const detalle = this.misVisitas().find((item) => item.visita.idVisita === idVisita);
    if (detalle?.oferta) {
      this.formularioPesaje.patchValue({
        pesoRealKg: detalle.oferta.pesoEstimadoKg,
        observacionesRecolector: '',
      });
    }
  }

  cambiarEstadoVisita(idVisita: number, estado: EstadoVisita): void {
    this.operacionService.actualizarEstadoVisita(idVisita, estado).subscribe({
      next: () => {
        this.mensajeOperacion.set(`Estado de visita actualizado a ${estado}.`);
      },
      error: (err: Error) => {
        this.errorMensaje.set(err.message);
      },
    });
  }

  registrarPesaje(): void {
    const activo = this.detalleActivo();
    if (!activo || this.formularioPesaje.invalid || this.enviando()) {
      this.formularioPesaje.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.errorMensaje.set(null);
    this.mensajeOperacion.set(null);

    const v = this.formularioPesaje.getRawValue();
    this.operacionService
      .registrarPesaje({
        idVisita: activo.visita.idVisita,
        pesoRealKg: Number(v.pesoRealKg),
        observacionesRecolector: v.observacionesRecolector,
        nuevoEstadoVisita: 'COMPLETADA',
      })
      .subscribe({
        next: (recoleccion) => {
          this.enviando.set(false);
          this.mensajeOperacion.set(
            `Pesaje guardado en SQL Server: ${recoleccion.pesoRealKg} kg × ${recoleccion.moneda} ${recoleccion.tarifaAplicadaPorKg.toFixed(2)} = ${recoleccion.moneda} ${recoleccion.importeCalculado.toFixed(2)}.`,
          );
          this.formularioPesaje.reset({ pesoRealKg: 0, observacionesRecolector: '' });
        },
        error: (err: Error) => {
          this.enviando.set(false);
          this.errorMensaje.set(err.message);
        },
      });
  }
}
