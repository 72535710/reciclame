import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Contacto } from './contacto';
import { environment } from '../../../../environments/environment';

describe('Contacto', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contacto],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(Contacto);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe validar el formulario antes de enviar y generar código de seguimiento al ser válido', () => {
    const fixture = TestBed.createComponent(Contacto);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.enviar();
    expect(component.formulario.invalid).toBe(true);
    expect(component.respuesta()).toBeNull();

    component.formulario.setValue({
      nombreCompleto: 'Carlos Mendoza',
      correo: 'carlos@ejemplo.com',
      telefono: '987654321',
      tipoConsulta: 'CIUDADANO',
      mensaje: 'Deseo consultar los horarios disponibles para recoger 12 kg de PET.',
    });

    component.enviar();
    const req = httpMock.expectOne(`${environment.apiUrl}/contacto`);
    expect(req.request.method).toBe('POST');
    req.flush({
      codigoSeguimiento: 'REC-123456',
      mensaje: 'Consulta recibida correctamente para Carlos Mendoza.',
      fechaRegistro: '2026-11-26T12:00:00Z',
    });

    expect(component.respuesta()?.codigoSeguimiento).toMatch(/^REC-\d{6}$/);
  });
});
