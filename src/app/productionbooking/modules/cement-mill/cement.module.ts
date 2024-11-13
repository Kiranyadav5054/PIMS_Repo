import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CementRoutingModule } from './cement-routing.module';
import { TabComponent } from './component/tab/tab.component';
import { TabMenuModule } from 'primeng/tabmenu';



@NgModule({
  declarations: [
    TabComponent
  ],
  imports: [
    CommonModule,
    CementRoutingModule,
    TabMenuModule
  ]
})
export class CementModule { }
