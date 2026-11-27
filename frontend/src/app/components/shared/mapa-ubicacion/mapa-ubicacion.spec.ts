import { TestBed } from '@angular/core/testing';
import { MapaUbicacion } from './mapa-ubicacion';

describe('MapaUbicacion', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapaUbicacion],
    }).compileComponents();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(MapaUbicacion);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe mostrar las coordenadas proporcionadas', () => {
    const fixture = TestBed.createComponent(MapaUbicacion);
    fixture.componentInstance.latitud = -12.0875;
    fixture.componentInstance.longitud = -77.0332;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('-12.0875');
    expect(compiled.textContent).toContain('-77.0332');
  });
});
