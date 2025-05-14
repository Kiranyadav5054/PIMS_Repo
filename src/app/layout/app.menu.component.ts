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
import { NgxPermissionsService } from 'ngx-permissions';
import { debounceTime, Subject, takeUntil } from 'rxjs';


@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {

    model: any;
    currentMode = 2;

    permission: any;

    private destroy$ = new Subject<void>();

    constructor(public layoutService: LayoutService, public permissionService: NgxPermissionsService,
        public handlingService: ProjectHandlingService) { }

    async ngOnInit() {


        this.model = await this.getMenu();

        this.handlingService.permissionFunction.pipe(takeUntil(this.destroy$), debounceTime(300)).subscribe(async (res) => {
            this.model = await this.getMenu();
            await this.checkParentVisiblity();
        })
    }

    async checkParentVisiblity() 
    {
        for (let i = 0; i < this.model.length; i++) {
            let item = this.model?.[i];
            if(item?.items?.[0].items){
                const child = item?.items?.[0].items;
                const allItemsInvisible = child.every(item => !item.visible);                
                this.model[i]['items'][0]['visible'] = allItemsInvisible == true ? false : true;
            }
        }
    }

    async getMenu() {
        return [
            {
                label: 'Menu',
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
                        icon: 'pi pi-folder-open',
                        items: [
                            { label: 'Booking', visible: await this.permissionService.hasPermission('BOOKING'), icon: 'pi pi-book', routerLink: ['/home/booking/manage'] },
                            { label: 'Clinker', visible: await this.permissionService.hasPermission('CEMENT_BOOKING'), icon: 'pi pi-book', routerLink: ['/home/booking/clinker'] },
                            { label: 'Cement', visible: await this.permissionService.hasPermission('CEMENT_BOOKING'), icon: 'pi pi-shopping-cart', routerLink: ['/home/cement-booking/manage'] },
                            { label: 'Flushing', visible: await this.permissionService.hasPermission('CEMENT_FLUSHING'), icon: 'pi pi-exclamation-circle', routerLink: ['/home/cement-flushing/manage'] },
                            // { label: 'Silo Level Elog', visible: await this.permissionService.hasPermission('SILO_LEVEL_ELOG'), icon: 'pi pi-discord', routerLink: ['/home/silo-level-elog/silo-level-elog'] },
                            { label: 'Silo All Elog', visible: await this.permissionService.hasPermission('SILO_LEVEL_ELOG_ALL'), icon: 'pi pi-file-excel', routerLink: ['/home/silo-all-elog/silo-all-elog'] },
                            { label: 'Quality Elog', visible: await this.permissionService.hasPermission('QUALITY_ELOG'), icon: 'pi pi-check-square', routerLink: ['/home/quality-elog/quality-elog'] },
                            // { label: 'Material Weighing Elog', visible: await this.permissionService.hasPermission('MATERIAL_WEIGHING_ELOG'), icon: 'pi pi-discord', routerLink: ['/home/material-weighing-elog/material-weighing-elog'] },
                            { label: 'Material Weighing Elog New', visible: await this.permissionService.hasPermission('MATERIAL_WEIGHING_ELOG_ALL'), icon: 'pi pi-server', routerLink: ['/home/material-weighing-elog-new/material-weighing-elog-new'] },

                        ]
                    }

                ]

            },
            {
                items: [
                    {
                        label: 'Power',
                        icon: 'pi pi-bolt',
                        items:
                            [
                                { label: 'Power Booking', visible: await this.permissionService.hasPermission('POWER_BOOKING'), icon: 'pi pi-bolt', routerLink: ['/home/power-booking/manage'] },
                                { label: 'Migo', visible: await this.permissionService.hasPermission('MIGO'), icon: 'pi pi-bolt', routerLink: ['/home/migo/migo'] },
                                { label: 'Ems', visible: await this.permissionService.hasPermission('EMS'), icon: 'pi pi-bolt', routerLink: ['/home/ems/ems'] },
                            ]
                    }

                ]
            },
            {
                // label: 'Configuration',
                items: [
                    {
                        label: 'Configuration',
                        icon: 'pi pi-cog',
                        items: [
                            { label: 'Role', visible: await this.permissionService.hasPermission('ROLE_MANAGE'), icon: 'pi pi-users', routerLink: ['/home/role/manage'] },
                            { label: 'Manage User', visible: await this.permissionService.hasPermission('MANAGE_USER'), icon: 'pi pi-users', routerLink: ['/home/user/manage'] },
                            { label: 'Region Master', visible: await this.permissionService.hasPermission('LOCATION_MANAGE'), icon: 'pi pi-map-marker', routerLink: ['/home/location/manage'] },
                            { label: 'Plants', visible: await this.permissionService.hasPermission('PLANT_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/plant/tab'] },
                            { label: 'Line Master', visible: await this.permissionService.hasPermission('LINE_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/line/manage'] },
                            { label: 'Section', visible: await this.permissionService.hasPermission('SECTION_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/section/section-tab'] },
                            { label: 'Resource', visible: await this.permissionService.hasPermission('RESOURCE_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/resource/manage-resource'] },
                            { label: 'Material', visible: await this.permissionService.hasPermission('MATERIAL_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/material/manage-material'] },
                            { label: 'Bom Master', visible: await this.permissionService.hasPermission('BOM_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/bom/manage'] },
                            { label: 'Deviation & Factor Master', visible: await this.permissionService.hasPermission('DEVIATION_FACTOR_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/factor/manage'] },
                            { label: 'Material Mix', visible: await this.permissionService.hasPermission('MATERIAL_MIX_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/material-mix/material-mix'] },
                            { label: 'Material Mapping', visible: await this.permissionService.hasPermission('MATERIAL_MAPPING'), icon: 'pi pi-align-justify', routerLink: ['/home/material-mapping/material-mapping'] },
                            { label: 'Stoppage TPH', visible: await this.permissionService.hasPermission('STOPPAGE_TPH_MANAGE'), icon: 'pi pi-align-justify', routerLink: ['/home/stoppage-tph/stoppage-tph'] },
                            { label: 'Formula', visible: await this.permissionService.hasPermission('FORMULA'), icon: 'pi pi-align-justify', routerLink: ['/home/formula/formula'] },
                            { label: 'Master Sync', visible: await this.permissionService.hasPermission('MASTER_SYNC'), icon: 'pi pi-sync', routerLink: ['/home/data-sync/data-sync'] },
                            { label: 'Reverse', visible: await this.permissionService.hasPermission('REVERSE'), icon: 'pi pi-step-backward', routerLink: ['/home/reverse/reverse'] },
                            { label: 'Section Mapping', visible: await this.permissionService.hasPermission('MASTER_SYNC'),icon: 'pi pi-align-justify', routerLink: ['/home/section-mapping/section-mapping'] },
                            { label: 'Cement Grade Details', visible: await this.permissionService.hasPermission('MASTER_SYNC'), icon: 'pi pi-align-justify', routerLink: ['/home/stoppage-material/stoppage-material'] },
                            { label: 'Production Tag Master', visible: await this.permissionService.hasPermission('MASTER_SYNC'), icon: 'pi pi-align-justify', routerLink: ['/home/production-master/production-master'] },
                            { label: 'EMS Tag Master', visible: await this.permissionService.hasPermission('MASTER_SYNC'), icon: 'pi pi-align-justify', routerLink: ['/home/ems-tag-master/ems-tag-master'] },
                            { label: 'BIS Norms', visible: await this.permissionService.hasPermission('MASTER_SYNC'), icon: 'pi pi-align-justify', routerLink: ['/home/bis-norms/bis-norms'] },
                        ]
                    },

                ]
            },
            {
                items: [
                    {
                        label: 'Reports',
                        icon: 'pi pi-file-excel',
                        items:
                            [
                                { label: 'Daily Reports',visible: await this.permissionService.hasPermission('BOOKING'),icon: 'pi pi-credit-card', routerLink: ['/home/report/view/daily-report/'] },
                                // { label: 'Migo', visible: await this.permissionService.hasPermission('MIGO'), icon: 'pi pi-discord', routerLink: ['/home/migo/migo'] },
                            ]
                    }

                ]
            },
        ];
    }

}
