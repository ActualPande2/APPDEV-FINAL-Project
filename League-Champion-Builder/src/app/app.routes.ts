import { Routes } from '@angular/router';
import { HomepageComponent } from './homepage/homepage.component';
import { ChampionDetailComponent } from './champion-detail/champion-detail.component';
import { ChampionsComponent } from './champions/champions.component';
import { ItemsComponent } from './items/items.component';
import { ItemDetailComponent } from './item-detail/item-detail.component';
import { LoginComponent } from './login/login.component';
import { authGuard } from './auth.guard';
import { Builder } from './builder/builder';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: HomepageComponent, canActivate: [authGuard] },
  { path: 'profile/:username', component: HomepageComponent, canActivate: [authGuard] },
  { path: 'items', component: ItemsComponent, canActivate: [authGuard] },
  { path: 'item/:id', component: ItemDetailComponent, canActivate: [authGuard] },
  { path: 'champions', component: ChampionsComponent, canActivate: [authGuard] },
  { path: 'champion/:id', component: ChampionDetailComponent, canActivate: [authGuard] },
  { path: 'builder', component: Builder, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];