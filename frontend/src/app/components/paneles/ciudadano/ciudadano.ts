import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { OperacionService } from '../../../services/operacion.service';
import { TarifaService } from '../../../services/tarifa.service';
import { AuthService } from '../../../services/auth.service';
import { MaterialTarifa } from '../../../interfaces/tarifa.interface';
import { CoordenadasMapa } from '../../../interfaces/direccion.interface';
import { MapaUbicacion } from '../../shared/mapa-ubicacion/mapa-ubicacion';

@Component({
  selector: 'app-panel-ciudadano',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MapaUbicacion],
  templateUrl: './ciudadano.html',
  styleUrl: './ciudadano.css',
})
export class PanelCiudadano implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly operacionService = inject(OperacionService);
  private readonly tarifaService = inject(TarifaService);
  private readonly authService = inject(AuthService);

  readonly sesion = this.authService.sesion;
  readonly tarifas = signal<MaterialTarifa[]>([]);
  readonly cargando = signal<boolean>(true);
  readonly enviando = signal<boolean>(false);
  readonly mensajeExito = signal<string | null>(null);
  readonly errorMensaje = signal<string | null>(null);

  readonly formulario = this.fb.nonNullable.group({
    idMaterial: [1, [Validators.required]],
    pesoEstimadoKg: [5, [Validators.required, Validators.min(0.5), Validators.max(2000)]],
    direccionTexto: ['Av. Arequipa 2450', [Validators.required, Validators.minLength(5)]],
    referenciaDireccion: ['Frente al parque', [Validators.required, Validators.minLength(3)]],
    distrito: ['Lince', [Validators.required, Validators.minLength(2)]],
    latitud: [-12.0875, [Validators.required]],
    longitud: [-77.0332, [Validators.required]],
    fechaPreferida: ['2026-12-01', [Validators.required]],
    horarioPreferido: ['09:00 - 12:00', [Validators.required]],
  });

  readonly misOfertas = this.operacionService.ofertas;

  readonly miHistorialVentas = computed(() => {
    const pagosPorRecoleccion = new Map(
      this.operacionService.pagos().map((p) => [p.idRecoleccion, p]),
    );
    return this.operacionService.recolecciones().map((rec) => ({
      ...rec,
      pago: pagosPorRecoleccion.get(rec.idRecoleccion) ?? null,
    }));
  });

  readonly estadisticas = computed(() => {
    const ofertas = this.misOfertas();
    const ventas = this.miHistorialVentas();
    const kgVendidos = ventas.reduce((acc, v) => acc + v.pesoRealKg, 0);
    const gananciasAcumuladas = ventas
      .filter((v) => v.pago?.estadoPago === 'PAGADO')
      .reduce((acc, v) => acc + v.importeCalculado, 0);
    const pendientes = ofertas.filter(
      (o) => o.estado !== 'FINALIZADA' && o.estado !== 'RECHAZADA',
    ).length;

    return {
      totalOfertas: ofertas.length,
      ofertasActivas: pendientes,
      kgVendidos: Math.round(kgVendidos * 100) / 100,
      gananciasAcumuladas: Math.round(gananciasAcumuladas * 100) / 100,
    };
  });

  ngOnInit(): void {
    forkJoin({
      tarifas: this.tarifaService.obtenerTarifasVigentes(),
      ofertas: this.operacionService.cargarOfertas(),
      recolecciones: this.operacionService.cargarRecolecciones(),
      pagos: this.operacionService.cargarPagos(),
    }).subscribe({
      next: ({ tarifas }) => {
        this.tarifas.set(tarifas);
        this.cargando.set(false);
      },
      error: (err: Error) => {
        this.errorMensaje.set(err.message);
        this.cargando.set(false);
      },
    });
  }

  actualizarUbicacion(coords: CoordenadasMapa): void {
    this.formulario.patchValue({
      latitud: coords.latitud,
      longitud: coords.longitud,
    });
  }

  registrarOferta(): void {
    if (this.formulario.invalid || this.enviando()) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.mensajeExito.set(null);
    this.errorMensaje.set(null);

    const v = this.formulario.getRawValue();
    this.operacionService
      .registrarOferta({
        idCiudadano: this.sesion()?.idPersona ?? 0,
        idMaterial: Number(v.idMaterial),
        pesoEstimadoKg: Number(v.pesoEstimadoKg),
        direccionTexto: v.direccionTexto,
        referenciaDireccion: v.referenciaDireccion,
        distrito: v.distrito,
        latitud: Number(v.latitud),
        longitud: Number(v.longitud),
        fechaPreferida: v.fechaPreferida,
        horarioPreferido: v.horarioPreferido,
      })
      .subscribe({
        next: (creada) => {
          this.enviando.set(false);
          this.mensajeExito.set(
            `Oferta ${creada.codigoOferta} registrada en SQL Server correctamente.`,
          );
        },
        error: (err: Error) => {
          this.enviando.set(false);
          this.errorMensaje.set(err.message);
        },
      });
  }
}
