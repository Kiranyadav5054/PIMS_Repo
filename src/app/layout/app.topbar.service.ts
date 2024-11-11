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
  

//   updateNote<T>(payload: UpdateMapping): Observable<T> {
//     return this.http.putMethod(APIConstant.updateNote, payload);
//   }

}
