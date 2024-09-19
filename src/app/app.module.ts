import { NgModule } from '@angular/core';
import { DatePipe, HashLocationStrategy, LocationStrategy, PathLocationStrategy } from '@angular/common';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { AppLayoutModule } from './layout/app.layout.module';
import { NgxPermissionsModule } from 'ngx-permissions';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { CookieModule } from 'ngx-cookie';
import { GlobalSharedService } from './core/services/globalShared.service';
import { MessageService } from 'primeng/api';
import { ConnectionService } from 'ng-connection-service';



@NgModule({
    declarations: [AppComponent],
    imports: [
        AppRoutingModule,
        AppLayoutModule,
        NgxPermissionsModule.forRoot(),
        HttpClientModule,
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useFactory: HttpLoaderfactory,
                deps: [HttpClient]
            }
        }),
        CookieModule.withOptions()
    ],
    providers: [
        GlobalSharedService,
        DatePipe,
        TranslateService,
        MessageService,
        ConnectionService,
    ],
    bootstrap: [AppComponent],
})
export class AppModule { }

export function HttpLoaderfactory(http: HttpClient) {
    // return new TranslateHttpLoader(http);
    return new TranslateHttpLoader(http);

}