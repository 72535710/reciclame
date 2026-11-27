import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { PanelAdministrador } from './administrador';
import { environment } from '../../../../environments/environment';

describe('PanelAdministrador', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PanelAdministrador],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(PanelAdministrador);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe cargar datos reales y registrar un pago pendiente vía POST /api/pagos', () => {
    const fixture = TestBed.createComponent(PanelAdministrador);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/tarifas`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/personas/recolectores`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/ofertas`).flush([
      {
        idOferta: 10,
        codigoOferta: 'OF-2026-0010',
        idCiudadano: 1,
        nombreCiudadano: 'Lucía Rojas',
        telefonoCiudadano: '987654321',
        idMaterial: 1,
        nombreMaterial: 'Botellas PET Transparente',
        pesoEstimadoKg: 10,
        idDireccion: 1,
        direccionTexto: 'Av. Arequipa 2450',
        referenciaDireccion: 'Frente al parque',
        distrito: 'Lince',
        latitud: -12.0875,
        longitud: -77.0332,
        fechaPreferida: '2026-12-01',
        horarioPreferido: '09:00 - 12:00',
        estado: 'VISITADA',
        fechaRegistro: '2026-11-26T10:00:00Z',
      },
    ]);
    httpMock.expectOne(`${environment.apiUrl}/visitas`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/recolecciones`).flush([
      {
        idRecoleccion: 30,
        idVisita: 20,
        idOferta: 10,
        codigoOferta: 'OF-2026-0010',
        idMaterial: 1,
        nombreMaterial: 'Botellas PET Transparente',
        pesoEstimadoKg: 10,
        pesoRealKg: 12,
        idTarifaAplicada: 1,
        tarifaAplicadaPorKg: 1.8,
        importeCalculado: 21.6,
        moneda: 'S/',
        observacionesRecolector: 'Conforme',
        fechaPesaje: '2026-11-26T12:00:00Z',
      },
    ]);
    httpMock.expectOne(`${environment.apiUrl}/pagos`).flush([]);

    expect(component.recoleccionesPendientesPago().length).toBe(1);
    component.registrarPago(30);

    const postPago = httpMock.expectOne(`${environment.apiUrl}/pagos`);
    expect(postPago.request.method).toBe('POST');
    postPago.flush({
      idPago: 40,
      idRecoleccion: 30,
      idOferta: 10,
      codigoOferta: 'OF-2026-0010',
      nombreCiudadano: 'Lucía Rojas',
      montoPagado: 21.6,
      moneda: 'S/',
      metodoPago: 'YAPE_PLIN',
      referenciaPago: 'OP-990125',
      estadoPago: 'PAGADO',
      fechaPago: '2026-11-26T12:10:00Z',
    });

    expect(component.recoleccionesPendientesPago().length).toBe(0);
  });
});
