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
      // {
      //   label: 'Cement Mill', command:()=>{
      //     this.router.navigate(['/home/cement-booking/manage/cement-mill']);
      //   } 
      // },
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
  }

}
