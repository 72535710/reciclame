import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TarifaService } from '../../../services/tarifa.service';
import { MaterialTarifa } from '../../../interfaces/tarifa.interface';

@Component({
  selector: 'app-precios',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './precios.html',
  styleUrl: './precios.css',
})
export class Precios implements OnInit {
  private readonly tarifaService = inject(TarifaService);
  readonly tarifas = signal<MaterialTarifa[]>([]);
  readonly cargando = signal<boolean>(true);

  ngOnInit(): void {
    this.tarifaService.obtenerTarifasVigentes().subscribe({
      next: (data) => {
        this.tarifas.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
      },
    });
  }
}
