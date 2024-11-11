import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
// import { AddMigo, DeleteMapping, GetMigo, GetMigoCostCenter, GetMigoQuantity, GetSfgRawMaterial, GetStorageLocation, UpdateMapping } from '../model/migo.model';

@Injectable({
  providedIn: 'root'
})
export class AppTopBarApiService {

  constructor(public http: HttpServiceService) { }

  getAllNotification<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllNotification);
  }

  notificationRead<T>(payload): Observable<T> {
    return this.http.putMethod(APIConstant.notificationRead, payload);
  }

  approveNotification<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.approveNotification,payload);
  }
  rejectNotification<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.rejectNotification,payload);
  }

}
