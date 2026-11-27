import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactoService } from '../../../services/contacto.service';
import {
  ConsultaContactoResponse,
  TipoConsultaContacto,
} from '../../../interfaces/contacto.interface';

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contacto.html',
  styleUrl: './contacto.css',
})
export class Contacto {
  private readonly fb = inject(FormBuilder);
  private readonly contactoService = inject(ContactoService);

  readonly enviando = signal<boolean>(false);
  readonly respuesta = signal<ConsultaContactoResponse | null>(null);
  readonly errorEnvio = signal<string | null>(null);

  readonly formulario = this.fb.nonNullable.group({
    nombreCompleto: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    correo: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,15}$/)]],
    tipoConsulta: ['CIUDADANO' as TipoConsultaContacto, [Validators.required]],
    mensaje: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(600)]],
  });

  enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.errorEnvio.set(null);

    this.contactoService.enviarConsulta(this.formulario.getRawValue()).subscribe({
      next: (res) => {
        this.respuesta.set(res);
        this.enviando.set(false);
        this.formulario.reset({
          nombreCompleto: '',
          correo: '',
          telefono: '',
          tipoConsulta: 'CIUDADANO',
          mensaje: '',
        });
      },
      error: () => {
        this.errorEnvio.set('No se pudo registrar la consulta. Inténtalo nuevamente.');
        this.enviando.set(false);
      },
    });
  }

  esInvalido(campo: keyof typeof this.formulario.controls): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }
}
