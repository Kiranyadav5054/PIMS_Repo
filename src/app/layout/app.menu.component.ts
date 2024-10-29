import { ChangeDetectorRef, OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { LayoutService } from './service/app.layout.service';
import { GlobalSharedService } from '../core/services/globalShared.service';
import { Role } from '../core/constants/role.constant';
import { MenuService } from './app.menu.service';
import { APIConstant } from '../core/constants/api.constants';
import { HttpServiceService } from '../core/services/network-service/http-service.service';
import { ProjectHandlingService } from '../core/services/project/project-handling.service';
import { ConfirmationService } from 'primeng/api';
import { Router } from '@angular/router';


@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {

    model: any[] = [];
    currentMode = 2;

    constructor(public layoutService: LayoutService) { }

    ngOnInit() {
        this.model = [
            {
                label: 'Home',
                items: [
                    { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/home/dashboard'] }
                ]
            },
            {
                // label: 'Production Booking',
                icon: 'pi pi-user',
                items: [
                    {
                        label: 'Production',
                        icon: 'pi pi-book',
                        items: [
                            { label: 'Booking', icon: 'pi pi-discord', routerLink: ['/home/booking/manage/crusher'] },
                            { label: 'Material Mapping', icon: 'pi pi-th-large', routerLink: ['/home/material-mapping/material-mapping'] },
                            { label: 'Silo Level Elog', icon: 'pi pi-discord', routerLink: ['/home/silo-level-elog/silo-level-elog'] },
                            { label: 'Quality Elog', icon: 'pi pi-discord', routerLink: ['/home/quality-elog/quality-elog'] },
                            { label: 'Material Weighing Elog', icon: 'pi pi-discord', routerLink: ['/home/material-weighing-elog/material-weighing-elog'] },
                        ]
                    }

                ]

            },
            {
                items: [
                    {
                        label: 'Power',
                        icon: 'pi pi-power-off',
                        items:
                            [
                                { label: 'Power Booking', icon: 'pi pi-discord', routerLink: ['/home/power-booking/manage/cpp'] },
                                { label: 'Migo', icon: 'pi pi-discord', routerLink: ['/home/migo/migo'] },
                            ]
                    }

                ]
            },
            {
                // label: 'Configuration',
                items: [
                    {
                        label: 'Configuration',
                        icon:'pi pi-cog',
                        items: [
                            { label: 'Role', icon: 'pi pi-fw pi-id-card', routerLink: ['/home/role/manage'] },
                            { label: 'Manage User', icon: 'pi pi-users', routerLink: ['/home/user/manage'] },
                            { label: 'Location Master', icon: 'pi pi-map-marker', routerLink: ['/home/location/manage'] },
                            { label: 'Plants', icon: 'pi pi-filter-fill', routerLink: ['/home/plant/tab'] },
                            { label: 'Line Master', icon: 'pi pi-discord', routerLink: ['/home/line/manage'] },
                            { label: 'Section', icon: 'pi pi-th-large', routerLink: ['/home/section/section-tab'] },
                            { label: 'Resource', icon: 'pi pi-th-large', routerLink: ['/home/resource/manage-resource'] },
                            { label: 'Material', icon: 'pi pi-th-large', routerLink: ['/home/material/manage-material'] },
                            { label: 'Bom Master', icon: 'pi pi-discord', routerLink: ['/home/bom/manage'] },
                            { label: 'Deviation & Factor Master', icon: 'pi pi-discord', routerLink: ['/home/factor/manage'] },
                            { label: 'Material Mix', icon: 'pi pi-discord', routerLink: ['/home/material-mix/material-mix'] },
                            { label: 'Stoppage TPH', icon: 'pi pi-discord', routerLink: ['/home/stoppage-tph/stoppage-tph'] }
                        ]
                    },

                ]
            },
        ];
    }
}
