import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { QualityElogRoutingModule } from './quality-elog-routing.module';
import { QualityElogComponent } from './component/quality-elog/quality-elog.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { FileUploadModule } from 'primeng/fileupload';
import { DialogModule } from 'primeng/dialog';



@NgModule({
  declarations: [
    QualityElogComponent
  ],
  imports: [
    CommonModule,
    QualityElogRoutingModule,
    ToastModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    TableModule,
    TagModule,
    ButtonModule,
    InputTextModule,
    TabViewModule,
    DropdownModule,
    TooltipModule,
    FileUploadModule,
    DialogModule
  ]
})
export class QualityElogModule { }
