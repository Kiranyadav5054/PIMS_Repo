import { ChangeDetectorRef, Component, ElementRef, Input, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ConfirmationService, MenuItem, SelectItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";
import { DialogService } from '../core/services/dialog/dialog.service';
import { GlobalSharedService } from '../core/services/globalShared.service';
import { Router } from '@angular/router';



@Component({
  selector: 'app-topbar',
  templateUrl: './app.topbar.component.html',

})
export class AppTopBarComponent implements OnInit, OnDestroy {
  items!: MenuItem[];

  @ViewChild('menubutton') menuButton!: ElementRef;

  @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

  @ViewChild('topbarmenu') menu!: ElementRef;


  constructor(public layoutService: LayoutService,public router:Router,
    public dialogService: DialogService,public globalService: GlobalSharedService) { }

  ngOnInit(): void {

    this.items = [
      { label: 'Setting', icon: 'pi pi-sliders-h' },
      {
        label: 'Logout', icon: 'pi pi-sign-out', command: () => {
          this.signOut();
        }
      }
    ];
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