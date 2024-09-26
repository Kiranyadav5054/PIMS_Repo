import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthRoutingModule } from './auth-routing.module';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';


@NgModule({
    imports: [
        CommonModule,
        AuthRoutingModule,
        TranslateModule,
        FormsModule,
        ReactiveFormsModule,
        InputTextModule,
        ButtonModule,
        ToastModule

    ],
    declarations: [
    ]
})
export class AuthModule { }
