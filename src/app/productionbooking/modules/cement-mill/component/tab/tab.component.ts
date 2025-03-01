import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxPermissionsService } from 'ngx-permissions';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-tab',
  templateUrl: './tab.component.html',
  styleUrl: './tab.component.scss'
})
export class TabComponent {

  tabs: MenuItem[] | undefined;;

  activeItem: MenuItem | undefined;

  routesPath = [
    '/home/cement-booking/manage/cement-mill',
    '/home/cement-booking/manage/cement-blackflushing',
    '/home/cement-booking/manage/cement-flushing',
  ];

  constructor(public router: Router, private route: ActivatedRoute, public permissionService: NgxPermissionsService) {

  }

  async ngOnInit() {
    this.tabs = [
      {
        label: 'Cement Mill', visible: await this.permissionService.hasPermission('CEMENT_BOOKING'), command: () => {
          this.router.navigate(['/home/cement-booking/manage/cement-mill']);
        }
      },
      {
        label: 'Advance Booking', visible: await this.permissionService.hasPermission('CEMENT_ADVANCE_BOOKING'), command: () => {
          this.router.navigate(['/home/cement-booking/manage/cement-blackflushing']);
        }
      },
      {
        label: 'Cement Flushing', visible: await this.permissionService.hasPermission('CEMENT_FLUSHING_OLD'), command: () => {
          this.router.navigate(['/home/cement-booking/manage/cement-flushing']);
        }
      }
    ]

    const index = this.tabs.findIndex(tab => tab.visible === true);
    this.activeItem = this.tabs[index];

    this.route.url.subscribe(urlSegment => {
      const currentPage = this.router.url;

      if (currentPage == '/home/cement-booking/manage') {

        this.router.navigate([this.routesPath[index]]);
        this.activeItem = this.tabs[index];
      }

      if (currentPage.includes('/home/cement-booking/manage/cement-mill')) {
        this.activeItem = this.tabs[0]
      }

      if (currentPage.includes('/home/cement-booking/manage/cement-blackflushing')) {
        this.activeItem = this.tabs[1]
      }

      if (currentPage.includes('/home/cement-booking/manage/cement-flushing')) {
        this.activeItem = this.tabs[2]
      }

    })
  }

}
