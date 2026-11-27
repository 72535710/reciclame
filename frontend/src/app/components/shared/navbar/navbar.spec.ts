import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Navbar } from './navbar';

describe('Navbar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(Navbar);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe mostrar la marca Reciclame y los enlaces públicos principales', () => {
    const fixture = TestBed.createComponent(Navbar);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Reciclame');
    expect(compiled.textContent).toContain('Inicio');
    expect(compiled.textContent).toContain('Cómo funciona');
    expect(compiled.textContent).toContain('Precios');
    expect(compiled.textContent).toContain('Simulador');
    expect(compiled.textContent).toContain('Contacto');
  });
});
