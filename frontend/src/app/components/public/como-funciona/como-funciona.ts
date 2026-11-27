import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PasoProceso {
  numero: number;
  titulo: string;
  actor: 'Ciudadano' | 'Organización' | 'Recolector';
  descripcion: string;
  icono: string;
}

@Component({
  selector: 'app-como-funciona',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './como-funciona.html',
  styleUrl: './como-funciona.css',
})
export class ComoFunciona {
  readonly pasos: PasoProceso[] = [
    {
      numero: 1,
      titulo: 'Registra tu oferta de botellas',
      actor: 'Ciudadano',
      descripcion:
        'Indica el tipo de material plástico, los kilogramos aproximados, tu dirección exacta y el horario disponible.',
      icono: 'bi-pencil-square',
    },
    {
      numero: 2,
      titulo: 'Revisión y programación de visita',
      actor: 'Organización',
      descripcion:
        'La organización valida la solicitud, confirma la fecha de visita y asigna un recolector autorizado.',
      icono: 'bi-calendar-check',
    },
    {
      numero: 3,
      titulo: 'Verificación y pesaje real',
      actor: 'Recolector',
      descripcion:
        'El recolector acude al domicilio, verifica el estado del material y registra el peso real en balanza.',
      icono: 'bi-scale',
    },
    {
      numero: 4,
      titulo: 'Cálculo transparente y pago',
      actor: 'Organización',
      descripcion:
        'Se aplica la tarifa vigente por kg, se calcula el importe (Peso real × Tarifa) y se registra el pago en tu historial.',
      icono: 'bi-cash-stack',
    },
  ];
}
