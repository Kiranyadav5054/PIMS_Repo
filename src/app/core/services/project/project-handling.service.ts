import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import * as _ from 'lodash';

@Injectable({
  providedIn: 'root'
})
export class ProjectHandlingService {

  public permissionSubject = new Subject<void>();
  public permissionFunction = this.permissionSubject.asObservable();

  constructor() { }


  refreshPermission(){
    this.permissionSubject.next();
  }

}
