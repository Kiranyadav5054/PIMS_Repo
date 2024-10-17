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
        label: 'Crusher' , command: () => {          
          this.router.navigate(['/home/booking/manage/crusher'])
        }
      },
      {
        label: 'Raw Meal', command: () => {
          this.router.navigate(['/home/booking/manage/raw-mill'])
        }
      },
      {
        label: 'Coal Mill', command: () => {
          // this.router.navigate(['/home/booking/manage/raw-mill'])
        }
      },
      {
        label: 'Clinker', command: () => {
          // this.router.navigate(['/home/booking/manage/raw-mill'])
        }
      },
      {
        label: 'Cement Mill', command: () => {
          // this.router.navigate(['/home/booking/manage/raw-mill'])
        }
      },
    ];

    this.activeItem = this.tabs[0];
  }

}
