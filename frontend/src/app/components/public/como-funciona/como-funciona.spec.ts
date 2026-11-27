import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ComoFunciona } from './como-funciona';

describe('ComoFunciona', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComoFunciona],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(ComoFunciona);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe mostrar los 4 pasos del proceso', () => {
    const fixture = TestBed.createComponent(ComoFunciona);
    fixture.detectChanges();
    expect(fixture.componentInstance.pasos.length).toBe(4);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Peso estimado vs. Peso real registrado');
  });
});
