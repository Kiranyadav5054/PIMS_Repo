import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddMigo, DeleteMapping, GetMigo, GetMigoCostCenter, GetMigoQuantity, GetSfgRawMaterial, GetStorageLocation, UpdateMapping } from '../model/migo.model';

@Injectable({
  providedIn: 'root'
})
export class MigoApiService {

  constructor(public http: HttpServiceService) { }

  getAllMigo<T>(payload: GetMigo): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllMigo, payload);
  }
  getMigoQuantity<T>(payload: GetMigoQuantity): Observable<T> {
    return this.http.getCallByParams(APIConstant.getMigoQuantity, payload);
  }
  getMigoCostCenter<T>(payload: GetMigoCostCenter): Observable<T> {
    return this.http.getCallByParams(APIConstant.getMigoCostCenter, payload);
  }
  getSfgRawMaterial<T>(payload: GetSfgRawMaterial): Observable<T> {
    return this.http.getCallByParams(APIConstant.getSfgRawMaterial, payload);
  }
  getStorageLocation<T>(payload: GetStorageLocation): Observable<T> {
    return this.http.postMethod(APIConstant.getStorageLocation, payload);
  }

  addMigo<T>(payload: AddMigo): Observable<T> {
    switch(payload.moveType){
      case '201':
        return this.http.postMethod(APIConstant.addMigo201, payload);
        break;
      case '309': 
        return this.http.postMethod(APIConstant.addMigo309, payload);
        break;
      case '501':
        return this.http.postMethod(APIConstant.addMigo501, payload);
        break;
      case '502':
        return this.http.postMethod(APIConstant.addMigo502, payload);
        break;
      case '512':
        return this.http.postMethod(APIConstant.addMigo512, payload);
        break;
    }
  }

  updateMigo<T>(payload: UpdateMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updateMigo, payload);
  }

  deleteMigo<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteMigo, payload);
  }
}
