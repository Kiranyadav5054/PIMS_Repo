import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { AppLayoutComponent } from "./layout/app.layout.component";
import { AuthGuardService } from './core/services/auth-guard/auth-guard.service';
import { Role } from './core/constants/role.constant';

@NgModule({
    imports: [
        RouterModule.forRoot([
            { path: '', redirectTo: 'auth', pathMatch: "full" },
            { path: 'auth', loadChildren: () => import('./productionbooking/modules/auth/auth.module').then(m => m.AuthModule) },
            {
                path: 'home', component: AppLayoutComponent,
                children: [
                    { path: 'dashboard', loadChildren: () => import('./productionbooking/modules/dashboard/dashboard.module').then(m => m.DashboardModule) },
                    { path: 'role', loadChildren: () => import('./productionbooking/modules/roles/roles.module').then(m => m.RolesModule) }
                ]
            },
            { path: '**', redirectTo: '/notfound' },
        ], { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', onSameUrlNavigation: 'reload' })
    ],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
