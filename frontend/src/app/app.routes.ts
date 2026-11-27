import { Routes } from '@angular/router';
import { Inicio } from './components/public/inicio/inicio';
import { ComoFunciona } from './components/public/como-funciona/como-funciona';
import { Precios } from './components/public/precios/precios';
import { Simulador } from './components/public/simulador/simulador';
import { Contacto } from './components/public/contacto/contacto';
import { Login } from './components/public/login/login';
import { PanelCiudadano } from './components/paneles/ciudadano/ciudadano';
import { PanelRecolector } from './components/paneles/recolector/recolector';
import { PanelAdministrador } from './components/paneles/administrador/administrador';
import { roleGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: '', component: Inicio, title: 'Reciclame — Tus botellas tienen valor' },
  { path: 'como-funciona', component: ComoFunciona, title: 'Cómo funciona — Reciclame' },
  { path: 'precios', component: Precios, title: 'Precios vigentes — Reciclame' },
  { path: 'simulador', component: Simulador, title: 'Simulador de ganancias — Reciclame' },
  { path: 'contacto', component: Contacto, title: 'Contacto — Reciclame' },
  { path: 'login', component: Login, title: 'Iniciar sesión — Reciclame' },
  {
    path: 'ciudadano',
    component: PanelCiudadano,
    canActivate: [roleGuard(['CIUDADANO', 'ADMINISTRADOR'])],
    title: 'Panel Ciudadano — Reciclame',
  },
  {
    path: 'recolector',
    component: PanelRecolector,
    canActivate: [roleGuard(['RECOLECTOR', 'ADMINISTRADOR'])],
    title: 'Panel Recolector — Reciclame',
  },
  {
    path: 'administrador',
    component: PanelAdministrador,
    canActivate: [roleGuard(['ADMINISTRADOR'])],
    title: 'Panel Administrador — Reciclame',
  },
  { path: '**', redirectTo: '' },
];
