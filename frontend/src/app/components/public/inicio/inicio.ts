import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TarifaService } from '../../../services/tarifa.service';
import { MaterialTarifa } from '../../../interfaces/tarifa.interface';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio implements OnInit {
  private readonly tarifaService = inject(TarifaService);
  readonly tarifasDestacadas = signal<MaterialTarifa[]>([]);

  ngOnInit(): void {
    this.tarifaService.obtenerTarifasVigentes().subscribe((tarifas) => {
      this.tarifasDestacadas.set(tarifas.slice(0, 3));
    });
  }
}
