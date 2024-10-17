import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-tab',
  templateUrl: './tab.component.html',
  styleUrl: './tab.component.scss'
})
export class TabComponent implements OnInit {

  tabs: MenuItem[] | undefined;;

  activeItem: MenuItem | undefined;

  constructor(public router: Router) {

  }


  ngOnInit() {
    this.tabs = [
      {
        label: 'Cpp' , command: () => {          
          this.router.navigate(['/home/power-booking/manage/cpp'])
        }
      },
      {
        label: 'Solar', command: () => {
          this.router.navigate(['/home/power-booking/manage/solar'])
        }
      },
      {
        label: 'WHRS', command: () => {
          this.router.navigate(['/home/power-booking/manage/whrs'])
        }
      },
    ];

    this.activeItem = this.tabs[0];
  }

}
