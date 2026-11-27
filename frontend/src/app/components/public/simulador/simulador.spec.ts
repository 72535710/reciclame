import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Simulador } from './simulador';
import { environment } from '../../../../environments/environment';

describe('Simulador', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Simulador],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(Simulador);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe calcular el importe multiplicando peso por tarifa y rechazar pesos negativos', () => {
    const fixture = TestBed.createComponent(Simulador);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const req = httpMock.expectOne(`${environment.apiUrl}/tarifas`);
    req.flush([
      {
        idTarifa: 1,
        idMaterial: 1,
        codigoMaterial: 'PET-TRANSPARENTE',
        nombreMaterial: 'Botellas PET Transparente',
        descripcion: 'Botellas limpias',
        requisitosAceptacion: ['Vacías'],
        tarifaPorKg: 1.8,
        moneda: 'S/',
        pesoMinimoKg: 3,
        vigenteDesde: '2026-11-01',
        activo: true,
      },
    ]);

    component.aplicarPesoRapido(10);
    expect(component.importeEstimado()).toBe(18);

    component.aplicarPesoRapido(-5);
    expect(component.formulario.controls.pesoKg.invalid).toBe(true);
    expect(component.importeEstimado()).toBe(0);
  });
});
