import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  LoginRequest,
  RegistrarCiudadanoRequest,
  TokenResponse,
} from '../interfaces/auth.interface';
import { Persona } from '../interfaces/persona.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = environment.apiUrl;

  /**
   * El token JWT se mantiene únicamente en memoria para evitar exposición en localStorage.
   */
  private readonly sesionState = signal<TokenResponse | null>(null);
  private readonly avisoSesionState = signal<string | null>(null);

  readonly sesion = this.sesionState.asReadonly();
  readonly avisoSesion = this.avisoSesionState.asReadonly();
  readonly estaAutenticado = computed(() => this.sesionState() !== null);
  readonly rolActual = computed(() => this.sesionState()?.rol ?? null);

  login(payload: LoginRequest): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.apiUrl}/auth/login`, payload).pipe(
      tap((res) => {
        this.sesionState.set(res);
        this.avisoSesionState.set(null);
      }),
    );
  }

  registrarCiudadano(payload: RegistrarCiudadanoRequest): Observable<Persona> {
    return this.http.post<Persona>(`${this.apiUrl}/personas`, payload);
  }

  getToken(): string | null {
    return this.sesionState()?.accessToken ?? null;
  }

  establecerSesionDemo(sesion: TokenResponse): void {
    this.sesionState.set(sesion);
  }

  logout(motivo?: string): void {
    this.sesionState.set(null);
    this.avisoSesionState.set(motivo ?? null);
    this.router.navigate(['/login']);
  }

  rutaPorRol(rol: string | null): string {
    switch (rol) {
      case 'CIUDADANO':
        return '/ciudadano';
      case 'RECOLECTOR':
        return '/recolector';
      case 'ADMINISTRADOR':
        return '/administrador';
      default:
        return '/';
    }
  }
}
