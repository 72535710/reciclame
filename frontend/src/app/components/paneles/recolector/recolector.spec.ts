import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { PanelRecolector } from './recolector';
import { environment } from '../../../../environments/environment';

describe('PanelRecolector', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PanelRecolector],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(PanelRecolector);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe calcular el importe multiplicando peso real por la tarifa aplicable', () => {
    const fixture = TestBed.createComponent(PanelRecolector);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/tarifas`).flush([
      {
        idTarifa: 3,
        idMaterial: 3,
        codigoMaterial: 'HDPE-ENVASES',
        nombreMaterial: 'Envases HDPE (Polietileno)',
        descripcion: 'Envases rígidos',
        requisitosAceptacion: ['Limpios'],
        tarifaPorKg: 1.5,
        moneda: 'S/',
        pesoMinimoKg: 3,
        vigenteDesde: '2026-11-01',
        activo: true,
      },
    ]);
    httpMock.expectOne(`${environment.apiUrl}/visitas`).flush([
      {
        idVisita: 1,
        idOferta: 10,
        codigoOferta: 'OF-2026-0010',
        idRecolector: 1,
        nombreRecolector: 'Diego Vargas',
        fechaProgramada: '2026-12-01',
        franjaHoraria: '09:00 - 12:00',
        estadoVisita: 'PROGRAMADA',
      },
    ]);
    httpMock.expectOne(`${environment.apiUrl}/ofertas`).flush([
      {
        idOferta: 10,
        codigoOferta: 'OF-2026-0010',
        idCiudadano: 1,
        nombreCiudadano: 'Lucía Rojas',
        telefonoCiudadano: '987654321',
        idMaterial: 3,
        nombreMaterial: 'Envases HDPE (Polietileno)',
        pesoEstimadoKg: 8,
        idDireccion: 1,
        direccionTexto: 'Jr. Manuel Segura 420',
        referenciaDireccion: 'Portón blanco',
        distrito: 'Lince',
        latitud: -12.0831,
        longitud: -77.0369,
        fechaPreferida: '2026-12-01',
        horarioPreferido: '09:00 - 12:00',
        estado: 'PROGRAMADA',
        fechaRegistro: '2026-11-26T10:00:00Z',
      },
    ]);
    httpMock.expectOne(`${environment.apiUrl}/recolecciones`).flush([]);

    component.seleccionarVisita(1);
    component.formularioPesaje.patchValue({
      pesoRealKg: 10,
      observacionesRecolector: 'Material limpio y seco',
    });

    expect(component.importeCalculado()).toBe(15);
  });
});
