import { ChangeDetectorRef, Component, ElementRef, Input, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ConfirmationService, MenuItem, SelectItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";
import { DialogService } from '../core/services/dialog/dialog.service';
import { GlobalSharedService } from '../core/services/globalShared.service';
import { Router } from '@angular/router';
import { AppTopBarApiService } from './app.topbar.service';
import { GlobalConstants } from '../core/constants/global.constants';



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
    public dialogService: DialogService,
    public globalService: GlobalSharedService,
    public appTopBarService: AppTopBarApiService,
  ) {
        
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
    this.notifications = [];
    this.getUserDetails();
    this.getAllNotification();
  }
  notificationRead(id){
    try {
        let payload = {
          "notificationId": id,
        }
    this.appTopBarService.notificationRead(payload).subscribe({
      next: (res) => {
        let resultData = res['result'];
        this.getAllNotification();
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialogService.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }
  catch(e){
    console.log(e)
  }
  }
  getRejected(id){
    try {
      let payload = {"id": id}
      this.appTopBarService.rejectNotification(payload).subscribe({
        next: (res) => {
          let resultData = res['result'];
          // this.getAllNotification()
          this.dialogService.successDialog(GlobalConstants.editSuccess)
          location.reload();
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialogService.warningDialog(GlobalConstants.somethingWentWrong);
        }
      });
    }
    catch (err) {}
  }
  getApproved(id){
    try {
      let payload = {"id": id}
      this.appTopBarService.approveNotification(payload).subscribe({
        next: (res) => {
          let resultData = res['result'];
          // this.getAllNotification();
          location.reload();
        },
        error: (error) => {
          console.log( error);
        }
      });
    }
    catch (err) {}
  }
  getAllNotification() {
    try {
      this.appTopBarService.getAllNotification().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          if(resultData.length>0){
            this.notifications = resultData;
          }
        },
        error: (error) => {
          console.log( error);
        }
      });
    }
    catch (err) {}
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
    this.userInfo = this.globalService.getLoggedInUser();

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