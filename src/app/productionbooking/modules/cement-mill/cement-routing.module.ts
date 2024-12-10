import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabComponent } from './component/tab/tab.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  {
    path: 'manage', component: TabComponent,
    children:[
      // { path: 'crusher', loadChildren: () => import('./modules/crusher/crusher.module').then(m => m.CrusherModule)},
      // { path: 'raw-mill', loadChildren: () => import('./modules/raw-mill/raw-mill.module').then(m => m.RawMillModule)},
      // { path: 'coal-mill', loadChildren: () => import('./modules/coal-mill/coal-mill.module').then(m => m.CoalMillModule)},
      // { path: 'clinker', loadChildren: () => import('./modules/clinker/clinker.module').then(m => m.ClinkerModule)},
      // { path: 'cement-mill', loadChildren: () => import('./modules/cement-mill/cement-mill.module').then(m => m.CementMillModule)},
      { path: 'cement-mill', loadChildren: () => import('../booking/modules/cement-mill/cement-mill.module').then(m => m.CementMillModule)},
      { path: 'cement-blackflushing', loadChildren: () => import('./modules/component-blackflush/component-blackflush.module').then(m => m.ComponentBlackflushModule)},
      { path: 'cement-flushing', loadChildren: () => import('./modules/cement-flushing/cement-flushing.module').then(m => m.CementFlushingModule)},
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CementRoutingModule { }
