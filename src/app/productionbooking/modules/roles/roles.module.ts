import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RolesRoutingModule } from './roles-routing.module';
import { ToastModule } from 'primeng/toast';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MenuModule } from 'primeng/menu';
import { CheckboxModule } from 'primeng/checkbox';
import { RoleManagementComponent } from './component/role-management/role-management.component';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';


@NgModule({
  declarations: [
    RoleManagementComponent
  ],
  imports: [
    CommonModule,
    RolesRoutingModule,
    ToastModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    TableModule,
    TagModule,
    ButtonModule,
    InputTextModule,
    MenuModule,
    CheckboxModule,
    ToastModule,
    TooltipModule,
    DialogModule
  ]
})
export class RolesModule { }
