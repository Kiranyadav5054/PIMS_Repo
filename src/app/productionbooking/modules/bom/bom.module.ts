import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BomRoutingModule } from './bom-routing.module';
import { BomsManagementComponent } from './component/bom-management/bom-management.component';
// import { MaterialMappingComponent } from './component/material-mapping/material-mapping.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
// import { TabComponent } from './component/tab/tab.component';
import { TabViewModule } from 'primeng/tabview';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';


@NgModule({
  declarations: [
    BomsManagementComponent,
  ],
  imports: [
    CommonModule,
    BomRoutingModule,
    ToastModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    TableModule,
    TagModule,
    ButtonModule,
    InputTextModule,
    TabViewModule,
    CheckboxModule,
    DropdownModule,
    DialogModule,
    CalendarModule
  ]
})
export class BomModule { }
