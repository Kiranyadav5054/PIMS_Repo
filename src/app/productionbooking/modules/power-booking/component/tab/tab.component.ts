import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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

  routesPath = [
    '/home/power-booking/manage/cpp',
    '/home/power-booking/manage/solar',
    '/home/power-booking/manage/whrs',
    '/home/power-booking/manage/digi-power',
  ];

  constructor(public router: Router, private route: ActivatedRoute,public permissionService: NgxPermissionsService) {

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
      {
        label: 'DG-POWER',visible: await this.permissionService.hasPermission('POWER_WHRS'), command: () => {
          this.router.navigate(['/home/power-booking/manage/digi-power'])
        }
      },
    ];

    const index = this.tabs.findIndex(tab => tab.visible === true);
    this.activeItem = this.tabs[index];

    this.route.url.subscribe(urlSegment => {
      const currentPage = this.router.url;

      if (currentPage == '/home/power-booking/manage') {

        this.router.navigate([this.routesPath[index]]);
        this.activeItem = this.tabs[index];
      }

      if (currentPage.includes('/home/power-booking/manage/cpp')) {
        this.activeItem = this.tabs[0]
      }

      if (currentPage.includes('/home/power-booking/manage/solar')) {
        this.activeItem = this.tabs[1]
      }

      if (currentPage.includes('/home/power-booking/manage/whrs')) {
        this.activeItem = this.tabs[2]
      }
      if (currentPage.includes('/home/power-booking/manage/digi-power')) {
        this.activeItem = this.tabs[3]
      }
      

    })
  }

}
