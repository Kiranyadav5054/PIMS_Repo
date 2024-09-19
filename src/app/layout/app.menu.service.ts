import { Injectable } from '@angular/core';
import { catchError, interval, Observable, of, retry, share, Subject, switchMap, takeUntil } from 'rxjs';
import { MenuChangeEvent } from './api/menuchangeevent';
import { APIConstant } from '../core/constants/api.constants';
import { HttpServiceService } from '../core/services/network-service/http-service.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { GlobalSharedService } from '../core/services/globalShared.service';
import { ProjectHandlingService } from '../core/services/project/project-handling.service';
import { DialogService } from '../core/services/dialog/dialog.service';

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  private menuSource = new Subject<MenuChangeEvent>();
  private resetSource = new Subject();

  menuSource$ = this.menuSource.asObservable();
  resetSource$ = this.resetSource.asObservable();
  private stopInterval$ = new Subject<void>();
  surveyFlag = false;
  _flagsurveyFlag = false;


  constructor(
    private http: HttpClient,
    private globalService: GlobalSharedService,
    public projectService: ProjectHandlingService,
    public dialogService: DialogService,
  ) { }

  onMenuStateChange(event: MenuChangeEvent) {
    this.menuSource.next(event);
  }

  reset() {
    this.resetSource.next(true);
  }

  getStatus(getNotification) {
    this._flagsurveyFlag = getNotification
    this.getNotificationData();
  }

  getNotificationData() {
    const user = this.globalService.getLoggedInUser();
    //  new EventSource(APIConstant.baseUrl + 'sse?clientId=' + user['id']);
    let apiUrl = (APIConstant.baseUrl + 'getnotifications?clientId=' + user['id']) // Replace with your API URL
    const headers = new HttpHeaders({
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
      Expires: '0',
    });
    return this.http.get(apiUrl, { headers });
  }

  getNotificationData1() {

    const user = this.globalService.getLoggedInUser();
    let apiUrl = (APIConstant.baseUrl + 'getnotifications?clientId=' + user['id']) // Replace with your API URL
    const headers = new HttpHeaders({
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
      Expires: '0',
    });
    return this.http.get(apiUrl, { headers });
  }



  startPolling() {
    return interval(2000).pipe(
      switchMap(() => this.getNotificationData()),
      takeUntil(this.stopInterval$) // Stop the interval when stopInterval$ emits
    );
  }
 
}
