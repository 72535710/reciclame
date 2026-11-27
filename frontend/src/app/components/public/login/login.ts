import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly modoRegistro = signal<boolean>(false);
  readonly cargando = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);
  readonly exitoRegistro = signal<string | null>(null);
  readonly avisoSesion = this.authService.avisoSesion;

  readonly formLogin = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly formRegistro = this.fb.nonNullable.group({
    nombres: ['', [Validators.required, Validators.minLength(2)]],
    apellidos: ['', [Validators.required, Validators.minLength(2)]],
    documentoIdentidad: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(20)]],
    telefono: ['', [Validators.required, Validators.minLength(7), Validators.maxLength(20)]],
    correo: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  cambiarModo(registro: boolean): void {
    this.modoRegistro.set(registro);
    this.errorMensaje.set(null);
    this.exitoRegistro.set(null);
  }

  iniciarSesion(): void {
    if (this.formLogin.invalid || this.cargando()) {
      this.formLogin.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.errorMensaje.set(null);

    this.authService.login(this.formLogin.getRawValue()).subscribe({
      next: (sesion) => {
        this.cargando.set(false);
        this.router.navigate([this.authService.rutaPorRol(sesion.rol)]);
      },
      error: (err: Error) => {
        this.cargando.set(false);
        this.errorMensaje.set(err.message);
      },
    });
  }

  registrarCiudadano(): void {
    if (this.formRegistro.invalid || this.cargando()) {
      this.formRegistro.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.errorMensaje.set(null);
    this.exitoRegistro.set(null);

    const valores = this.formRegistro.getRawValue();
    this.authService
      .registrarCiudadano({
        rol: 'CIUDADANO',
        ...valores,
      })
      .subscribe({
        next: (persona) => {
          this.cargando.set(false);
          this.exitoRegistro.set(
            `Cuenta creada para ${persona.nombres} ${persona.apellidos}. Ya puedes iniciar sesión.`,
          );
          this.formLogin.patchValue({ correo: persona.correo, password: '' });
          this.modoRegistro.set(false);
        },
        error: (err: Error) => {
          this.cargando.set(false);
          this.errorMensaje.set(err.message);
        },
      });
  }
}
