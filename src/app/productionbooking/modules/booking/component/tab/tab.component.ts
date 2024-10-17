import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-tab',
  templateUrl: './tab.component.html',
  styleUrl: './tab.component.scss'
})
export class TabComponent implements OnInit {

  tabs: MenuItem[] | undefined;;

  activeItem: MenuItem | undefined;

  constructor(public router: Router, private route: ActivatedRoute) {

  }


  ngOnInit() {
    this.tabs = [
      {
        label: 'Crusher', routerLink: '/home/booking/manage/crusher'
      },
      {
        label: 'Raw Mill', routerLink: '/home/booking/manage/raw-mill'
      },
      {
        label: 'Coal Mill', routerLink: '/home/booking/manage/coal-mill'
      },
      {
        label: 'Clinker', routerLink: '/home/booking/manage/clinker'
      },
      {
        label: 'Cement Mill', routerLink: '/home/booking/manage/cement-mill'
      },
    ];

    this.route.url.subscribe(urlSegment => {
      const currentPage = this.router.url;
      this.activeItem = this.tabs.find(item => currentPage.includes(item.routerLink))
    })

    // this.activeItem = this.tabs[0];
  }

}
