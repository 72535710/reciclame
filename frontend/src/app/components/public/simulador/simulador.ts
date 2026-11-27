import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TarifaService } from '../../../services/tarifa.service';
import { MaterialTarifa } from '../../../interfaces/tarifa.interface';

@Component({
  selector: 'app-simulador',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './simulador.html',
  styleUrl: './simulador.css',
})
export class Simulador implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly tarifaService = inject(TarifaService);

  readonly tarifas = signal<MaterialTarifa[]>([]);
  readonly tarifaSeleccionadaId = signal<number>(1);
  readonly pesoIngresado = signal<number>(5);

  readonly formulario = this.fb.nonNullable.group({
    idTarifa: [1, [Validators.required]],
    pesoKg: [5, [Validators.required, Validators.min(0.1), Validators.max(5000)]],
  });

  readonly tarifaActual = computed(() => {
    const id = this.tarifaSeleccionadaId();
    return this.tarifas().find((item) => item.idTarifa === id) ?? null;
  });

  readonly importeEstimado = computed(() => {
    const tarifa = this.tarifaActual();
    const peso = this.pesoIngresado();
    if (!tarifa || this.formulario.controls.pesoKg.invalid) {
      return 0;
    }
    return this.tarifaService.calcularImporte(peso, tarifa.tarifaPorKg);
  });

  readonly cumplePesoMinimo = computed(() => {
    const tarifa = this.tarifaActual();
    const peso = this.pesoIngresado();
    if (!tarifa || peso <= 0) {
      return false;
    }
    return peso >= tarifa.pesoMinimoKg;
  });

  ngOnInit(): void {
    this.tarifaService.obtenerTarifasVigentes().subscribe((data) => {
      this.tarifas.set(data);
      if (data.length > 0) {
        this.tarifaSeleccionadaId.set(data[0].idTarifa);
        this.formulario.patchValue({ idTarifa: data[0].idTarifa }, { emitEvent: false });
      }
    });

    this.formulario.controls.idTarifa.valueChanges.subscribe((value) => {
      this.tarifaSeleccionadaId.set(Number(value));
    });

    this.formulario.controls.pesoKg.valueChanges.subscribe((value) => {
      this.pesoIngresado.set(Number(value));
    });
  }

  aplicarPesoRapido(kg: number): void {
    this.formulario.controls.pesoKg.setValue(kg);
    this.formulario.controls.pesoKg.markAsTouched();
  }
}
