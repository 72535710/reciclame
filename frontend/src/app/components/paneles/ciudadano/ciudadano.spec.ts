import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { PanelCiudadano } from './ciudadano';
import { environment } from '../../../../environments/environment';
import { By } from '@angular/platform-browser';
import { MapaUbicacion } from '../../shared/mapa-ubicacion/mapa-ubicacion';

describe('PanelCiudadano', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PanelCiudadano],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(PanelCiudadano);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe cargar datos iniciales y registrar una nueva oferta vía POST /api/ofertas', () => {
    const fixture = TestBed.createComponent(PanelCiudadano);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/tarifas`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/ofertas`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/recolecciones`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/pagos`).flush([]);

    component.formulario.patchValue({
      pesoEstimadoKg: 9.5,
      direccionTexto: 'Calle Los Pinos 310',
      referenciaDireccion: 'Casa esquina verde',
    });
    const mapa = fixture.debugElement.query(By.directive(MapaUbicacion))
      .componentInstance as MapaUbicacion;
    mapa.ubicacionSeleccionada.emit({ latitud: -12.123456, longitud: -77.123456 });
    expect(component.formulario.controls.latitud.value).toBe(-12.123456);
    expect(component.formulario.controls.longitud.value).toBe(-77.123456);
    component.registrarOferta();

    const postReq = httpMock.expectOne(`${environment.apiUrl}/ofertas`);
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body.latitud).toBe(-12.123456);
    expect(postReq.request.body.longitud).toBe(-77.123456);
    postReq.flush({
      idOferta: 500,
      codigoOferta: 'OF-2026-0500',
      idCiudadano: 1,
      nombreCiudadano: 'Lucía Rojas',
      telefonoCiudadano: '987654321',
      idMaterial: 1,
      nombreMaterial: 'Botellas PET Transparente',
      pesoEstimadoKg: 9.5,
      idDireccion: 1,
      direccionTexto: 'Calle Los Pinos 310',
      referenciaDireccion: 'Casa esquina verde',
      distrito: 'Lince',
      latitud: -12.0875,
      longitud: -77.0332,
      fechaPreferida: '2026-12-01',
      horarioPreferido: '09:00 - 12:00',
      estado: 'REGISTRADA',
      fechaRegistro: '2026-11-26T12:00:00Z',
    });

    expect(component.misOfertas().length).toBe(1);
    expect(component.mensajeExito()).toContain('OF-2026-0500');
  });
});
