import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { AppLayoutComponent } from "./layout/app.layout.component";
import { AuthGuardService } from './core/services/auth-guard/auth-guard.service';

@NgModule({
    imports: [
        RouterModule.forRoot([
            { path: '', redirectTo: 'auth', pathMatch: "full" },
            { path: 'auth', loadChildren: () => import('./productionbooking/modules/auth/auth.module').then(m => m.AuthModule) },
            {
                path: 'home', component: AppLayoutComponent,
                children: [
                    { path: 'dashboard', loadChildren: () => import('./productionbooking/modules/dashboard/dashboard.module').then(m => m.DashboardModule) , canActivate: [AuthGuardService]},
                    { path: 'role', loadChildren: () => import('./productionbooking/modules/roles/roles.module').then(m => m.RolesModule),canActivate: [AuthGuardService] },
                    { path: 'user', loadChildren: () => import('./productionbooking/modules/user/user.module').then(m => m.UserModule),canActivate: [AuthGuardService] },
                    { path: 'location', loadChildren: () => import('./productionbooking/modules/location/location.module').then(m => m.LocationModule),canActivate: [AuthGuardService] },
                    { path: 'plant', loadChildren: () => import('./productionbooking/modules/plants/plants.module').then(m => m.PlantsModule),canActivate: [AuthGuardService] },
                    { path: 'line', loadChildren: () => import('./productionbooking/modules/line/line.module').then(m => m.LineModule),canActivate: [AuthGuardService] },
                    { path: 'section', loadChildren: () => import('./productionbooking/modules/section/section.module').then(m => m.SectionModule),canActivate: [AuthGuardService] },
                    { path: 'resource', loadChildren: () => import('./productionbooking/modules/resource/resource.module').then(m => m.ResourceModule),canActivate: [AuthGuardService] },
                    { path: 'material', loadChildren: () => import('./productionbooking/modules/material/material.module').then(m => m.MaterialModule),canActivate: [AuthGuardService] },
                    { path: 'material-mapping', loadChildren: () => import('./productionbooking/modules/material-mapping/material-mapping.module').then(m => m.MaterialMappingModule),canActivate: [AuthGuardService] },
                    { path: 'bom', loadChildren: () => import('./productionbooking/modules/bom/bom.module').then(m => m.BomModule),canActivate: [AuthGuardService] },
                    { path: 'factor', loadChildren: () => import('./productionbooking/modules/factor/factor.module').then(m => m.FactorModule),canActivate: [AuthGuardService] },
                    { path: 'material-mix', loadChildren: () => import('./productionbooking/modules/material-mix/material-mix.module').then(m => m.MaterialMixModule),canActivate: [AuthGuardService] },
                    { path: 'stoppage-tph', loadChildren: () => import('./productionbooking/modules/stoppage-tph/stoppage-tph.module').then(m => m.StoppageTphModule),canActivate: [AuthGuardService] },
                    { path: 'silo-level-elog', loadChildren: () => import('./productionbooking/modules/silo-level-elog/silo-level-elog.module').then(m => m.SiloLevelElogModule),canActivate: [AuthGuardService] },
                    { path: 'quality-elog', loadChildren: () => import('./productionbooking/modules/quality-elog/quality-elog.module').then(m => m.QualityElogModule),canActivate: [AuthGuardService] },
                    { path: 'booking', loadChildren: () => import('./productionbooking/modules/booking/booking.module').then(m => m.BookingModule),canActivate: [AuthGuardService] },
                    { path: 'material-weighing-elog', loadChildren: () => import('./productionbooking/modules/material-weighing-elog/material-weighing-elog.module').then(m => m.MaterialWeighingElogModule),canActivate: [AuthGuardService] },
                    { path: 'power-booking', loadChildren: () => import('./productionbooking/modules/power-booking/power-booking.module').then(m => m.PowerBookingModule),canActivate: [AuthGuardService] },
                    { path: 'migo', loadChildren: () => import('./productionbooking/modules/migo/migo.module').then(m => m.MigoModule),canActivate: [AuthGuardService] },
                    
                ]
            },
            { path: '**', redirectTo: '/notfound' },
        ], { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', onSameUrlNavigation: 'reload' })
    ],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
