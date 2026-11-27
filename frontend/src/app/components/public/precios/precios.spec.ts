import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Precios } from './precios';
import { environment } from '../../../../environments/environment';

describe('Precios', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Precios],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(Precios);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe renderizar los materiales y tarifas vigentes desde la API', () => {
    const fixture = TestBed.createComponent(Precios);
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

    fixture.detectChanges();
    expect(fixture.componentInstance.tarifas().length).toBe(1);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Botellas PET Transparente');
  });
});
