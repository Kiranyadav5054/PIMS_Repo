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
        label: 'Cement Mill', command:()=>{
          this.router.navigate(['/home/cement-booking/manage/cement-mill']);
        } 
      },
      {
        label: 'Advance Booking', command:()=>{
           this.router.navigate(['/home/cement-booking/manage/cement-blackflushing']);
        }
      },
      {
        label: 'Cement Flushing', command:()=>{
           this.router.navigate(['/home/cement-booking/manage/cement-flushing']);
        }
      }
    ]

    this.activeItem = this.tabs[0];
    this.route.url.subscribe(urlSegment => {
      const currentPage = this.router.url;
      // console.log("currentPage" , currentPage);
      // console.log("tabs", this.tabs);
      
      // console.log(this.tabs.find(item => currentPage.includes("cement")));
      
      // this.activeItem = this.tabs.find(item => currentPage.includes(item.label))

      if(currentPage.includes('/home/cement-booking/manage/cement-mill')){
        this.activeItem = this.tabs[0]
      }

      if(currentPage.includes('/home/cement-booking/manage/cement-blackflushing')){
        this.activeItem = this.tabs[1]
      }

      if(currentPage.includes('/home/cement-booking/manage/cement-flushing')){
        this.activeItem = this.tabs[2]
      }

    })
  }

}
