import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Inicio } from './inicio';
import { environment } from '../../../../environments/environment';

describe('Inicio', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Inicio],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(Inicio);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe cargar las tarifas destacadas desde la API y mostrar el eslogan', () => {
    const fixture = TestBed.createComponent(Inicio);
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
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Tus botellas tienen valor.');
    expect(fixture.componentInstance.tarifasDestacadas().length).toBe(1);
  });
});
