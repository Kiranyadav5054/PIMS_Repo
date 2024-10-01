import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SectionRoutingModule } from './section-routing.module';
import { TabComponent } from './component/tab/tab.component';
import { SectionMasterManagementComponent } from './component/section-master-management/section-master-management.component';
import { SectionTypeManagementComponent } from './component/section-type-management/section-type-management.component';
import { ToastModule } from 'primeng/toast';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';


@NgModule({
  declarations: [
    TabComponent,
    SectionMasterManagementComponent,
    SectionTypeManagementComponent
  ],
  imports: [
    CommonModule,
    SectionRoutingModule,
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
    TooltipModule
  ]
})
export class SectionModule { }
