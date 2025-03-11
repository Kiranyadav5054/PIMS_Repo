import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BisNormsRoutingModule } from './bis-norms-routing.module';
import { BisNormsComponent } from './component/bis-norms/bis-norms.component';
import { ToastModule } from 'primeng/toast';


@NgModule({
  declarations: [
    BisNormsComponent
  ],
  imports: [
    CommonModule,
    BisNormsRoutingModule,
    ToastModule
  ]
})
export class BisNormsModule { }
