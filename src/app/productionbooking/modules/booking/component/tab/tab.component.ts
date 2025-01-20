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

  constructor(public router: Router, private route: ActivatedRoute , public permissionService: NgxPermissionsService) {

  }


  async ngOnInit() {

    this.tabs = [
      {
        label: 'Crusher',visible: await this.permissionService.hasPermission('CRUSHER'), command:()=>{
          this.router.navigate(['/home/booking/manage/crusher']);
        } //routerLink: '/home/booking/manage/crusher'
      },
      {
        label: 'Raw Mill',visible: await this.permissionService.hasPermission('RAWMILL'), command:()=>{
          this.router.navigate(['/home/booking/manage/raw-mill']);
        }//routerLink: '/home/booking/manage/raw-mill'
      },
      {
        label: 'Coal Mill',visible: await this.permissionService.hasPermission('COALMILL'), command:()=>{
          this.router.navigate(['/home/booking/manage/coal-mill']);
        }//routerLink: '/home/booking/manage/coal-mill'
      },
      {
        label: 'Clinker',visible: await this.permissionService.hasPermission('CLINKER'), command:()=>{
          this.router.navigate(['/home/booking/manage/clinker']);
        }//routerLink: '/home/booking/manage/clinker'
      },
      // {
      //   label: 'Cement', command:()=>{
      //     this.router.navigate(['/home/booking/manage/cement-mill']);
      //   }//routerLink: '/home/booking/manage/cement-mill'
      // },
    ];

    this.activeItem = this.tabs[0];

    this.route.url.subscribe(urlSegment => {
      const currentPage = this.router.url;
      // console.log("currentPage" , currentPage);
      // console.log("tabs", this.tabs);
      
      // console.log(this.tabs.find(item => currentPage.includes("cement")));
      
      // this.activeItem = this.tabs.find(item => currentPage.includes(item.label))

      if(currentPage.includes('/home/booking/manage/crusher')){
        this.activeItem = this.tabs[0]
      }

      if(currentPage.includes('/home/booking/manage/raw-mill')){
        this.activeItem = this.tabs[1]
      }


      if(currentPage.includes('/home/booking/manage/coal-mill')){
        this.activeItem = this.tabs[2]
      }

      if(currentPage.includes('/home/booking/manage/clinker')){
        this.activeItem = this.tabs[3]
      }

      // if(currentPage.includes('/home/booking/manage/cement-mill')){
      //   this.activeItem = this.tabs[4]
      // }
    })

    // this.activeItem = this.tabs[0];
  }

}
