import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-tab',
  templateUrl: './tab.component.html',
  styleUrl: './tab.component.scss'
})
export class TabComponent {

  tabs: MenuItem[] | undefined;;

  activeItem: MenuItem | undefined;

  constructor(public router: Router, private route: ActivatedRoute) {

  }

  ngOnInit(){
    this.tabs = [
      {
        label: 'Daily Report', command:()=>{
           this.router.navigate(['/home/report/view/daily-report']);
        }
      },
      {
        label: 'Driver & Power Report', command:()=>{
           this.router.navigate(['/home/report/view/power-report']);
        }
      }
    ]
  }

}
