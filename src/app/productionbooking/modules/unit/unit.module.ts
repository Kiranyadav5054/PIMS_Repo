import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UnitRoutingModule } from './unit-routing.module';
import { UnitManagementComponent } from './unit-management/unit-management.component';


@NgModule({
  declarations: [
    UnitManagementComponent
  ],
  imports: [
    CommonModule,
    UnitRoutingModule
  ]
})
export class UnitModule { }
