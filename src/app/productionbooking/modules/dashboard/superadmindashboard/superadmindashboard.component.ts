import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { debounceTime, Subscription } from 'rxjs';
import { LayoutService } from 'src/app/layout/service/app.layout.service';
import { PlantApiService } from '../../plants/service/plant-api.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { RoleApiService } from '../../roles/service/role-api.service';
import { NgxPermissionsService } from 'ngx-permissions';
import { Location } from '@angular/common';
import { ProjectHandlingService } from 'src/app/core/services/project/project-handling.service';
import * as moment from 'moment';
import { Table } from 'primeng/table';

@Component({
    selector: 'app-superadmindashboard',
    templateUrl: './superadmindashboard.component.html',
    styleUrl: './superadmindashboard.component.scss'
})
export class SuperadmindashboardComponent implements OnInit, OnDestroy {

    items!: MenuItem[];

    products!: any;

    chartData: any;

    chartOptions: any;

    subscription!: Subscription;

    allPlants: any;
    selectedPlant: any;

    plantOnlineOffline: any;

    displayedColumns = [
        { label: 'Plant Code', def: 'plantCode' },
        { label: 'Plant Name', def: 'plantName' },
        { label: 'Plant Display Name', def: 'plantDisplayName' },
        { label: 'Line', def: 'Line' },
        { label: 'Source', def: 'plantSource' },
        { label: 'Date', def: 'Timestamp' },
        { label: 'Status', def: 'commsStatus' },
    ]

    private intervalId: any;
    @ViewChild('filter') filter!: ElementRef;

    filterColumn: any;

    constructor(public layoutService: LayoutService, public plantAPI: PlantApiService,
        public globalService: GlobalSharedService, public dialogService: DialogService,
        public roleAPI: RoleApiService, public permissionsservice: NgxPermissionsService,
        private handlingService: ProjectHandlingService) {
        this.subscription = this.layoutService.configUpdate$
            .pipe(debounceTime(25))
            .subscribe((config) => {
                this.initChart();
            });
    }

    ngOnInit() {
        this.initChart();
        this.getAssignedPlantList();
        // this.productService.getProductsSmall().then(data => this.products = data);

        this.filterColumn = this.displayedColumns.map(item => {
            return item.def
        });

        this.items = [
            { label: 'Add New', icon: 'pi pi-fw pi-plus' },
            { label: 'Remove', icon: 'pi pi-fw pi-minus' }
        ];

        this.getPlantStatus();
        this.intervalId = setInterval(() => {
            this.getPlantStatus();
        }, 30000);
    }

    async getPlantStatus() {

        this.plantAPI.getPlantStatusByParams({}).subscribe({
            next: async (res) => {
                this.plantOnlineOffline = res['result'];
                const currentDate = moment();
                this.plantOnlineOffline.map(item => {
                    const diffInMinutes= currentDate.diff(moment(item['Timestamp']), 'minutes' );
                    if(diffInMinutes > 15) {
                        item['commsStatus'] = 'False';
                    }
                    item['Timestamp'] = moment(item['Timestamp']).format("DD-MM-YYYY HH:mm")
                    item['plantSource'] = item['plantSource'] == 'PROD' ? 'OPC' : item['plantSource'];
                })
            },
            error: (error) => {
                console.log(GlobalConstants.apiError, error);
            }
        })
    }

    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }



    async getAssignedPlantList() {
        this.plantAPI.getAllPlantByParams({ allAssigned: 1, userId: this.globalService.getLoggedInUser()?.user_id }).subscribe({
            next: async (res) => {
                this.allPlants = res['result']['rows'];

                const selected = await this.allPlants.filter(item => item.is_selected == 1);

                this.selectedPlant = selected?.length > 0 ? selected?.[0] : this.allPlants?.length == 0 ? [] : this.allPlants?.[0];

                const selectedPlantId = { plant_id: this.selectedPlant?.plant_id };
                await this.updatePlantSelection(selectedPlantId, false);
            },
            error: (error) => {
                console.log(GlobalConstants.apiError, error);
            }
        })
    }

    updatePlantSelection(plant, autoReload) {
        this.plantAPI.updatePlantSelection({ plantId: plant?.plant_id }).subscribe({
            next: async (res) => {
                this.dialogService.successDialog("Plant Selection Change.");
                await this.getPlantUserAccess(plant?.plant_id);
                if (autoReload) {
                    // this.location.go(this.location.path());
                }
            },
            error: (error) => {
                console.log(GlobalConstants.apiError, error);
            }
        })
    }

    getPlantUserAccess(plantId) {
        this.roleAPI.getPlantWiseAccess({ plantId: plantId, userId: this.globalService.getLoggedInUser()?.user_id }).subscribe({
            next: async (res) => {
                // this.dialogService.successDialog(res);
                const access = res['result']['access'];
                await this.globalService.setUserAccess(access ? access : []);
                this.globalService.loadUserAccess();
                this.handlingService.refreshPermission();

            },
            error: (error) => {
                console.log(GlobalConstants.apiError, error);
            }
        })
    }

    initChart() {
        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color');
        const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
        const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

        this.chartData = {
            labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
            datasets: [
                {
                    label: 'First Dataset',
                    data: [65, 59, 80, 81, 56, 55, 40],
                    fill: false,
                    backgroundColor: documentStyle.getPropertyValue('--bluegray-700'),
                    borderColor: documentStyle.getPropertyValue('--bluegray-700'),
                    tension: .4
                },
                {
                    label: 'Second Dataset',
                    data: [28, 48, 40, 19, 86, 27, 90],
                    fill: false,
                    backgroundColor: documentStyle.getPropertyValue('--green-600'),
                    borderColor: documentStyle.getPropertyValue('--green-600'),
                    tension: .4
                }
            ]
        };

        this.chartOptions = {
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder,
                        drawBorder: false
                    }
                },
                y: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder,
                        drawBorder: false
                    }
                }
            }
        };
    }

    ngOnDestroy() {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }

        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }
}
