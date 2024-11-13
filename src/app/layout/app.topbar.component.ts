import { ChangeDetectorRef, Component, ElementRef, Input, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ConfirmationService, MenuItem, SelectItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";
import { DialogService } from '../core/services/dialog/dialog.service';
import { GlobalSharedService } from '../core/services/globalShared.service';
import { Router } from '@angular/router';



@Component({
  selector: 'app-topbar',
  templateUrl: './app.topbar.component.html',
  styles: [
    `.layout-topbar-menu{
      
    }`
  ]

})
export class AppTopBarComponent implements OnInit, OnDestroy {
  items!: MenuItem[];
  userInfo: any;

  notifications!:MenuItem[];
  userDetails:any;
  currentURL:any;
  @ViewChild('menubutton') menuButton!: ElementRef;

  @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

  @ViewChild('topbarmenu') menu!: ElementRef;
  userName: any;
  @ViewChild('topbarmenu') menuNote!: ElementRef;


  constructor(public layoutService: LayoutService,public router:Router,
    public dialogService: DialogService,public globalService: GlobalSharedService) {
        
     }

  ngOnInit(): void {

    this.items = [
      // { label: 'Setting', icon: 'pi pi-sliders-h' },
      {
        label: 'Logout', icon: 'pi pi-sign-out', command: () => {
          this.signOut();
        }
      }
    ];
    this.userInfo = this.globalService.getLoggedInUser();
    this.userName = this.userInfo.first_name;
    //console.log('userInfo in top barr',this.userInfo);
    this.notifications = [
      { label: 'No 1', icon: 'pi pi-sliders-h' },
      {
        label: 'No 2', icon: 'pi pi-sliders-h'
        // command: () => {
          // this.signOut();
        // }
      }
    ];
    this.getUserDetails()
  }
  getUserDetails(){
    this.currentURL = window.location.href;
    console.log('this.currentURL==',this.currentURL)
    if (this.currentURL) {
      let urlSplitArray = this.currentURL.split("/");
      this.currentURL = urlSplitArray[2];
    } 
    let userDetailsPropertyName = this.currentURL + "_userDetails";
    this.userDetails= JSON.parse(sessionStorage.getItem(userDetailsPropertyName));
    console.log('this.userDetails==',this.userDetails)

  }
  ngOnDestroy(): void {
  }


  clearAllSession() {
    this.globalService.clearUser();
  }

  signOut() {
    this.dialogService.confirmDialog('Confirmation', 'Are you sure you want to proceed?', () => {
      this.clearAllSession();
      this.router.navigate(['/auth'])
    });
  }
}