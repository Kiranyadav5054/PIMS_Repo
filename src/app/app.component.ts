import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { NgxPermissionsService } from 'ngx-permissions';
import { PrimeNGConfig } from 'primeng/api';
import { HttpServiceService } from './core/services/network-service/http-service.service';
import { NavigationEnd, Router } from '@angular/router';
import { GlobalSharedService } from './core/services/globalShared.service';
import { APIConstant } from './core/constants/api.constants';
import { Role } from './core/constants/role.constant';
import { UserService } from './core/services/user/user.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

    title = 'DalmiaProductionBooking';
    projectId: any;
    currentScreen: string;

    constructor(private primengConfig: PrimeNGConfig,
        private translateService: TranslateService,
        private permissionsservice: NgxPermissionsService,
        private httpService: HttpServiceService,
        private router: Router,
        private userService: UserService,
        private globalService: GlobalSharedService) {
        this.translateService.addLangs(['en', 'fr', 'test']);
        this.translateService.setDefaultLang('en');
        this.translateService.use('en');
    }

    ngOnInit() {
        this.primengConfig.ripple = true;

        this.getUserDetails();

        this.router.events.subscribe(event => {
            if (event instanceof NavigationEnd) {
                // Store the current screen path when navigation ends
                this.currentScreen = this.router.url;
            }
        });
    }

    getUserPermission(id) {
        
    }

    getUserDetails() {
       
    }

    checkLoggedInUser() {
        if (this.globalService.getLoggedInUser() && this.globalService.getJwtToken()) {

            const user = this.globalService.getLoggedInUser();

            this.router.navigate(["home/dashboard/superadmin"]);
        }
        else {
            this.globalService.removeJwtToken();
            this.globalService.removeUser();

            this.router.navigate(["auth"]);
        }
    }

    getUerById() {

    }

    loadPermission() {
        let permissions = this.globalService.getLoggedInUserPermission();
        this.permissionsservice.loadPermissions(permissions);
    }
}
