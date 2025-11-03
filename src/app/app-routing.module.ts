import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { AppLayoutComponent } from "./layout/app.layout.component";
import { AuthGuardService } from './core/services/auth-guard/auth-guard.service';
import { EmsTagMasterModule } from './productionbooking/modules/ems-tag-master/ems-tag-master.module';

@NgModule({
    imports: [
        RouterModule.forRoot([
            { path: '', redirectTo: 'auth', pathMatch: "full" },
            { path: 'auth', loadChildren: () => import('./productionbooking/modules/auth/auth.module').then(m => m.AuthModule) },
            {
                path: 'home', component: AppLayoutComponent,
                children: [
                    {
                        path: 'dashboard', loadChildren: () => import('./productionbooking/modules/dashboard/dashboard.module').then(m => m.DashboardModule),
                        canActivate: [AuthGuardService]
                    },
                    {
                        path: 'role', loadChildren: () => import('./productionbooking/modules/roles/roles.module').then(m => m.RolesModule), canActivate: [AuthGuardService],
                        data: {
                            access: 'ROLE_MANAGE'
                        }
                    },
                    {
                        path: 'user', loadChildren: () => import('./productionbooking/modules/user/user.module').then(m => m.UserModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MANAGE_USER'
                        }
                    },
                    {
                        path: 'location', loadChildren: () => import('./productionbooking/modules/location/location.module').then(m => m.LocationModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'LOCATION_MANAGE'
                        }
                    },
                    {
                        path: 'plant', loadChildren: () => import('./productionbooking/modules/plants/plants.module').then(m => m.PlantsModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'PLANT_MANAGE'
                        }
                    },
                    {
                        path: 'line', loadChildren: () => import('./productionbooking/modules/line/line.module').then(m => m.LineModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'LINE_MANAGE'
                        }
                    },
                    {
                        path: 'section', loadChildren: () => import('./productionbooking/modules/section/section.module').then(m => m.SectionModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'SECTION_MANAGE'
                        }
                    },
                    {
                        path: 'resource', loadChildren: () => import('./productionbooking/modules/resource/resource.module').then(m => m.ResourceModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'RESOURCE_MANAGE'
                        }
                    },
                    {
                        path: 'material', loadChildren: () => import('./productionbooking/modules/material/material.module').then(m => m.MaterialModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MATERIAL_MANAGE'
                        }
                    },
                    {
                        path: 'material-mapping', loadChildren: () => import('./productionbooking/modules/material-mapping/material-mapping.module').then(m => m.MaterialMappingModule), canActivate: [AuthGuardService], data: {
                            access: 'MATERIAL_MAPPING'
                        }
                    },
                    {
                        path: 'bom', loadChildren: () => import('./productionbooking/modules/bom/bom.module').then(m => m.BomModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'BOM_MANAGE'
                        }
                    },
                    {
                        path: 'factor', loadChildren: () => import('./productionbooking/modules/factor/factor.module').then(m => m.FactorModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'DEVIATION_FACTOR_MANAGE'
                        }
                    },
                    {
                        path: 'material-mix', loadChildren: () => import('./productionbooking/modules/material-mix/material-mix.module').then(m => m.MaterialMixModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MATERIAL_MIX_MANAGE'
                        }
                    },
                    {
                        path: 'stoppage-tph', loadChildren: () => import('./productionbooking/modules/stoppage-tph/stoppage-tph.module').then(m => m.StoppageTphModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'STOPPAGE_TPH_MANAGE'
                        }
                    },
                    {
                        path: 'formula', loadChildren: () => import('./productionbooking/modules/formula/formula.module').then(m => m.FormulaModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'FORMULA'
                        }
                    },
                    {
                        path: 'silo-level-elog', loadChildren: () => import('./productionbooking/modules/silo-level-elog/silo-level-elog.module').then(m => m.SiloLevelElogModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'SILO_LEVEL_ELOG'
                        }
                    },
                    {
                        path: 'silo-all-elog', loadChildren: () => import('./productionbooking/modules/silo-all-elog/silo-all-elog.module').then(m => m.SiloAllElogModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'SILO_LEVEL_ELOG_ALL'
                        }
                    },
                    {
                        path: 'quality-elog', loadChildren: () => import('./productionbooking/modules/quality-elog/quality-elog.module').then(m => m.QualityElogModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'QUALITY_ELOG'
                        }
                    },
                    {
                        path: 'booking', loadChildren: () => import('./productionbooking/modules/booking/booking.module').then(m => m.BookingModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'BOOKING'
                        }
                    },
                    {
                        path: 'material-weighing-elog', loadChildren: () => import('./productionbooking/modules/material-weighing-elog/material-weighing-elog.module').then(m => m.MaterialWeighingElogModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MATERIAL_WEIGHING_ELOG'
                        }
                    },
                    {
                        path: 'material-weighing-elog-new', loadChildren: () => import('./productionbooking/modules/material-weighing-elog-new/material-weighing-elog-new.module').then(m => m.MaterialWeighingElogNewModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MATERIAL_WEIGHING_ELOG_ALL'
                        }
                    },
                    {
                        path: 'power-booking', loadChildren: () => import('./productionbooking/modules/power-booking/power-booking.module').then(m => m.PowerBookingModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'POWER_BOOKING'
                        }
                    },
                    {
                        path: 'migo', loadChildren: () => import('./productionbooking/modules/migo/migo.module').then(m => m.MigoModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MIGO'
                        }
                    },
                    {
                        path: 'data-sync', loadChildren: () => import('./productionbooking/modules/data-sync/data-sync.module').then(m => m.DataSyncModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MASTER_SYNC'
                        }
                    },
                    {
                        path: 'reverse', loadChildren: () => import('./productionbooking/modules/reverse/reverse.module').then(m => m.ReverseModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'REVERSE'
                        }
                    },
                    {
                        path: 'section-mapping', loadChildren: () => import('./productionbooking/modules/section-mapping/section-mapping.module').then(m => m.SectionMappingModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MASTER_SYNC'
                        }
                    },

                    {
                        path: 'stoppage-material', loadChildren: () => import('./productionbooking/modules/stoppage-material/stoppage-material.module').then(m => m.StoppageMaterialModule), canActivate: [AuthGuardService],
                        data: {
                            access: 'MASTER_SYNC'
                        }
                    },
                    {
                        path: 'production-master', loadChildren: () => import('./productionbooking/modules/production-master/production-master.module').then(m => m.ProductionMasterModule), canActivate: [AuthGuardService],
                        data: {
                            access: 'MASTER_SYNC'
                        }
                    },
                    {
                        path: 'ems-tag-master', loadChildren: () => import('./productionbooking/modules/ems-tag-master/ems-tag-master-routing.module').then(m => m.EmsTagMasterRoutingModule), canActivate: [AuthGuardService],
                        data: {
                            access: 'MASTER_SYNC'
                        }
                    },
                    {
                        path: 'cement-booking', loadChildren: () => import('./productionbooking/modules/cement-mill/cement.module').then(m => m.CementModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'BOOKING'
                        }
                    },
                    {
                        path: 'cement-flushing', loadChildren: () => import('./productionbooking/modules/cement-flushing/cement-flushing.module').then(m => m.CementFlushingModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'CEMENT_FLUSHING'
                        }
                    },
                    {
                        path: 'report', loadChildren: () => import('./productionbooking/modules/report/report.module').then(m => m.ReportModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'ONLY_REPORT'
                        }
                    },
                    {
                        path : 'ems', loadChildren: () => import('./productionbooking/modules/ems/ems.module').then(m => m.EmsModule), canActivate: [AuthGuardService],
                        data: {
                            access: 'EMS'
                        }
                    },
                    {
                        path: 'bis-norms', loadChildren: () => import('./productionbooking/modules/bis-norms/bis-norms.module').then(m => m.BisNormsModule), canActivate: [AuthGuardService], 
                        data: {
                            access: 'MASTER_SYNC'
                        }
                    },
                    
                    

                ]
            },
            { path: '**', redirectTo: '/notfound' },
        ], { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', onSameUrlNavigation: 'reload' })
    ],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
