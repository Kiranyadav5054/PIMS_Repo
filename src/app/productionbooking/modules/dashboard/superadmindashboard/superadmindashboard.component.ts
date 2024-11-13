import { Component, OnDestroy, OnInit } from '@angular/core';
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

    constructor(public layoutService: LayoutService, public plantAPI: PlantApiService,
        public globalService: GlobalSharedService, public dialogService: DialogService,
        public roleAPI: RoleApiService, public permissionsservice: NgxPermissionsService, private location: Location) {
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

        this.items = [
            { label: 'Add New', icon: 'pi pi-fw pi-plus' },
            { label: 'Remove', icon: 'pi pi-fw pi-minus' }
        ];
    }

    async getAssignedPlantList() {
        this.plantAPI.getAllPlantByParams({ allAssigned: 1, userId: this.globalService.getLoggedInUser()?.user_id }).subscribe({
            next: async (res) => {
                this.allPlants = res['result']['rows'];

                const selected = await this.allPlants.filter(item => item.is_selected == 1);

                this.selectedPlant = selected?.length > 0 ? selected?.[0] : this.allPlants?.length == 0 ? [] : this.allPlants?.[0];

                console.log("Selected Plant", this.selectedPlant);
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
                // if (autoReload) {
                //     // this.location.go(this.location.path());
                //     window.location.reload();
                // }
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
                console.log("Current access", access);
                await this.globalService.setUserAccess(access ? access : []);
                this.permissionsservice.loadPermissions(access);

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
    }
}
