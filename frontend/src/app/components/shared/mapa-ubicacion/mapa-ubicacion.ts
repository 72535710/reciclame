import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';
import { CoordenadasMapa } from '../../../interfaces/direccion.interface';

@Component({
  selector: 'app-mapa-ubicacion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mapa-ubicacion.html',
  styleUrl: './mapa-ubicacion.css',
})
export class MapaUbicacion implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapaContenedor', { static: true })
  private readonly mapaContenedor!: ElementRef<HTMLDivElement>;

  @Input() latitud = -12.0875;
  @Input() longitud = -77.0332;
  @Input() zoom = 15;
  @Input() modoSeleccion = false;
  @Input() etiquetaPopup = 'Ubicación seleccionada';

  @Output() readonly ubicacionSeleccionada = new EventEmitter<CoordenadasMapa>();

  private map: L.Map | null = null;
  private marker: L.Marker | null = null;
  private observadorTamano: ResizeObserver | null = null;

  private readonly marcadorIcono = L.divIcon({
    className: 'reciclame-map-pin',
    html: '<div class="pin-badge"><i class="bi bi-geo-alt-fill"></i></div>',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -28],
  });

  ngAfterViewInit(): void {
    this.inicializarMapa();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map || !this.marker) {
      return;
    }
    if (changes['latitud'] || changes['longitud']) {
      const coords = L.latLng(this.latitud, this.longitud);
      this.marker.setLatLng(coords);
      this.map.setView(coords, this.map.getZoom());
    }
    if (changes['etiquetaPopup'] && this.etiquetaPopup) {
      this.marker.bindPopup(this.etiquetaPopup);
    }
  }

  ngOnDestroy(): void {
    this.observadorTamano?.disconnect();
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private inicializarMapa(): void {
    const el = this.mapaContenedor?.nativeElement;
    if (!el || typeof window === 'undefined') {
      return;
    }

    this.map = L.map(el, {
      center: [this.latitud, this.longitud],
      zoom: this.zoom,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.map);

    this.marker = L.marker([this.latitud, this.longitud], {
      icon: this.marcadorIcono,
      draggable: this.modoSeleccion,
    }).addTo(this.map);

    if (this.etiquetaPopup) {
      this.marker.bindPopup(this.etiquetaPopup);
    }

    if (this.modoSeleccion) {
      this.map.on('click', (event: L.LeafletMouseEvent) => {
        this.actualizarMarcador(event.latlng.lat, event.latlng.lng);
      });
      this.marker.on('dragend', () => {
        const pos = this.marker?.getLatLng();
        if (pos) {
          this.actualizarMarcador(pos.lat, pos.lng);
        }
      });
    }

    if (typeof ResizeObserver !== 'undefined') {
      this.observadorTamano = new ResizeObserver(() => this.map?.invalidateSize());
      this.observadorTamano.observe(el);
    }
  }

  private actualizarMarcador(lat: number, lng: number): void {
    const latitud = Math.round(lat * 1000000) / 1000000;
    const longitud = Math.round(lng * 1000000) / 1000000;
    this.marker?.setLatLng([latitud, longitud]);
    this.ubicacionSeleccionada.emit({ latitud, longitud });
  }
}
