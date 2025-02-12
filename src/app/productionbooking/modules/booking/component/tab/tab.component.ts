import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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

  // activeItem: MenuItem | undefined;
  activeItem: MenuItem | undefined;

  routesPath = [
    '/home/booking/manage/crusher',
    '/home/booking/manage/raw-mill',
    '/home/booking/manage/coal-mill',
    '/home/booking/manage/clinker'
  ];

  constructor(public router: Router,
     private route: ActivatedRoute, 
    private changeDetectorRef: ChangeDetectorRef,
    public permissionService: NgxPermissionsService) {

  }


  async ngOnInit() {

    this.tabs = [
      {
        label: 'Crusher', visible: await this.permissionService.hasPermission('CRUSHER'), command: () => {
          this.router.navigate(['/home/booking/manage/crusher']);
        } //routerLink: '/home/booking/manage/crusher'
      },
      {
        label: 'Raw Mill', visible: await this.permissionService.hasPermission('RAWMILL'), command: () => {
          this.router.navigate(['/home/booking/manage/raw-mill']);
        }//routerLink: '/home/booking/manage/raw-mill'
      },
      {
        label: 'Coal Mill', visible: await this.permissionService.hasPermission('COALMILL'), command: () => {
          this.router.navigate(['/home/booking/manage/coal-mill']);
        }//routerLink: '/home/booking/manage/coal-mill'
      },
      {
        label: 'Clinker', visible: await this.permissionService.hasPermission('CLINKER'), command: () => {
          this.router.navigate(['/home/booking/manage/clinker']);
        }//routerLink: '/home/booking/manage/clinker'
      },
    ];

    const index = this.tabs.findIndex(tab => tab.visible === true);
    this.activeItem = this.tabs[index];

    this.changeDetectorRef.detectChanges();

    this.route.url.subscribe(urlSegment => {
      const currentPage = this.router.url;

      if (currentPage == '/home/booking/manage') {

        this.router.navigate([this.routesPath[index]]);
        this.activeItem = this.tabs[index];
      }

      if (currentPage.includes('/home/booking/manage/crusher')) {
        this.activeItem = this.tabs[0]
      }

      if (currentPage.includes('/home/booking/manage/raw-mill')) {
        this.activeItem = this.tabs[1]
      }


      if (currentPage.includes('/home/booking/manage/coal-mill')) {
        this.activeItem = this.tabs[2]
      }

      if (currentPage.includes('/home/booking/manage/clinker')) {
        this.activeItem = this.tabs[3]
      }

    })
  }

}
