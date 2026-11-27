import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

function formatearErrorHttp(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor de Reciclame. Verifica que FastAPI esté en ejecución.';
  }

  const backendDetail =
    typeof error.error?.detail === 'string'
      ? error.error.detail
      : Array.isArray(error.error?.detail)
        ? error.error.detail.map((d: { msg?: string }) => d.msg).join(', ')
        : null;

  switch (error.status) {
    case 400:
      return backendDetail ?? 'Solicitud inválida. Revisa los datos ingresados.';
    case 401:
      return backendDetail ?? 'Tu sesión expiró o las credenciales son incorrectas.';
    case 403:
      return backendDetail ?? 'No tienes permisos para realizar esta acción.';
    case 404:
      return backendDetail ?? 'El recurso solicitado no fue encontrado.';
    case 422:
      return backendDetail ?? 'Error de validación en los campos enviados.';
    case 500:
      return backendDetail ?? 'Error interno en el servidor o base de datos.';
    default:
      return backendDetail ?? 'Ocurrió un error inesperado al procesar la solicitud.';
  }
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  const requestWithAuth = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(requestWithAuth).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/login')) {
        authService.logout('Tu sesión ha expirado. Inicia sesión nuevamente.');
      }
      return throwError(() => new Error(formatearErrorHttp(error)));
    }),
  );
};
