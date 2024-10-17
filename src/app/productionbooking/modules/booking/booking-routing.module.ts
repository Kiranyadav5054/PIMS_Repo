import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabComponent } from './component/tab/tab.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  {
    path: 'manage', component: TabComponent,
    children:[
      { path: 'crusher', loadChildren: () => import('./modules/crusher/crusher.module').then(m => m.CrusherModule)},
      { path: 'raw-mill', loadChildren: () => import('./modules/raw-mill/raw-mill.module').then(m => m.RawMillModule)}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingRoutingModule { }
