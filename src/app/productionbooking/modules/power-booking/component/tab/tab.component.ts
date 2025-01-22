import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgxPermissionsService } from 'ngx-permissions';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-tab',
  templateUrl: './tab.component.html',
  styleUrl: './tab.component.scss'
})
export class TabComponent implements OnInit {

  tabs: MenuItem[] | undefined;;

  activeItem: MenuItem | undefined;

  constructor(public router: Router,public permissionService: NgxPermissionsService) {

  }


  async ngOnInit() {
    this.tabs = [
      {
        label: 'Cpp' ,visible: await this.permissionService.hasPermission('POWER_CPP'), command: () => {          
          this.router.navigate(['/home/power-booking/manage/cpp'])
        }
      },
      {
        label: 'Solar',visible: await this.permissionService.hasPermission('POWER_SOLAR'), command: () => {
          this.router.navigate(['/home/power-booking/manage/solar'])
        }
      },
      {
        label: 'WHRS',visible: await this.permissionService.hasPermission('POWER_WHRS'), command: () => {
          this.router.navigate(['/home/power-booking/manage/whrs'])
        }
      },
    ];

    this.activeItem = this.tabs[0];
  }

}
