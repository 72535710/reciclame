import { TestBed } from '@angular/core/testing';
import * as L from 'leaflet';
import { vi } from 'vitest';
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

  it('emite coordenadas al hacer clic solo en modo selección', () => {
    const fixture = TestBed.createComponent(MapaUbicacion);
    fixture.componentInstance.modoSeleccion = true;
    const ubicaciones: { latitud: number; longitud: number }[] = [];
    fixture.componentInstance.ubicacionSeleccionada.subscribe((coords) => ubicaciones.push(coords));
    fixture.detectChanges();

    const mapa = fixture.nativeElement.querySelector('.mapa-contenedor') as HTMLElement;
    mapa.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 100, clientY: 100 }));

    expect(ubicaciones).toHaveLength(1);
    expect(ubicaciones[0]).not.toEqual({ latitud: -12.0875, longitud: -77.0332 });
  });

  it('no emite coordenadas al hacer clic en modo de visualización', () => {
    const fixture = TestBed.createComponent(MapaUbicacion);
    const ubicaciones: { latitud: number; longitud: number }[] = [];
    fixture.componentInstance.ubicacionSeleccionada.subscribe((coords) => ubicaciones.push(coords));
    fixture.detectChanges();

    const mapa = fixture.nativeElement.querySelector('.mapa-contenedor') as HTMLElement;
    mapa.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 100, clientY: 100 }));

    expect(ubicaciones).toHaveLength(0);
  });

  it('actualiza el tamaño cuando cambia el contenedor y desconecta el observador', () => {
    let observador: ResizeObserverPrueba | undefined;
    class ResizeObserverPrueba implements ResizeObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();

      constructor(private readonly callback: ResizeObserverCallback) {
        observador = this;
      }

      notificar(): void {
        this.callback([], this);
      }
    }

    vi.stubGlobal('ResizeObserver', ResizeObserverPrueba);
    const invalidar = vi.spyOn(L.Map.prototype, 'invalidateSize');
    const fixture = TestBed.createComponent(MapaUbicacion);
    try {
      fixture.detectChanges();
      expect(observador?.observe).toHaveBeenCalledWith(
        fixture.nativeElement.querySelector('.mapa-contenedor'),
      );
      invalidar.mockClear();
      observador?.notificar();
      expect(invalidar).toHaveBeenCalled();
      fixture.destroy();
      expect(observador?.disconnect).toHaveBeenCalled();
    } finally {
      fixture.destroy();
      invalidar.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});
