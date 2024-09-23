import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { AppLayoutComponent } from "./layout/app.layout.component";
import { AuthGuardService } from './core/services/auth-guard/auth-guard.service';
import { Role } from './core/constants/role.constant';

@NgModule({
    imports: [
        RouterModule.forRoot([
            { path: '', redirectTo: 'auth', pathMatch: "full" },
            { path: 'auth', loadChildren: () => import('./productionbooking/components/auth/auth.module').then(m => m.AuthModule) },
            {
                path: 'home', component: AppLayoutComponent,
                children: [
                    { path: 'superadmin', loadChildren: () => import('./productionbooking/components/dashboard/dashboard.module').then(m => m.DashboardModule) }
                ]
            },
            { path: '**', redirectTo: '/notfound' },
        ], { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', onSameUrlNavigation: 'reload' })
    ],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
