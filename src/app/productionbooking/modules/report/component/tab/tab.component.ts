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
      },
      {
        label: 'Tag Report', command:()=>{
           this.router.navigate(['/home/report/view/tag-wise-report']);
        }
      },
      {
        label: 'Auto Manual Report', command:()=>{
           this.router.navigate(['/home/report/view/auto-manual-report']);
        }
      },
      // {
      //   label: 'Power Manual Tag', command:()=>{
      //      this.router.navigate(['/home/report/view/power-manual-tag']);
      //   }
      // }
    ]
    this.activeItem = this.tabs[0];
    this.route.url.subscribe(urlSegment => {
      const currentPage = this.router.url;
      if(currentPage.includes('/home/report/view/daily-report')){
        this.activeItem = this.tabs[0]
      }
      if(currentPage.includes('/home/report/view/power-report')){
        this.activeItem = this.tabs[1]
      }
      if(currentPage.includes('/home/report/view/tag-wise-report')){
        this.activeItem = this.tabs[2]
      }

      if(currentPage.includes('/home/report/view/auto-manual-report')){
        this.activeItem = this.tabs[3]
      }
      if(currentPage.includes('/home/report/view/power-manual-tag')){
        this.activeItem = this.tabs[4]
      }
    })
  }
}
