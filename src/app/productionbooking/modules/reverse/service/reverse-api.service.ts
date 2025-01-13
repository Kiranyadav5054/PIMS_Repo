import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import {  DeleteMapping,  GetSfgRawMaterial, GetStorageLocation, UpdateMapping } from '../model/reverse.model';

@Injectable({
  providedIn: 'root'
})
export class ReverseApiService {

  constructor(public http: HttpServiceService) { }

  getAllReverse<T>(payload): Observable<T> {
    // return this.http.getCallByParams(APIConstant.getAllReverse, payload);
    return ;
  }
  getReverseQuantity<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getMigoQuantity, payload);
  }
  getReverseCostCenter<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getMigoCostCenter, payload);
  }
  getSfgRawMaterial<T>(payload: GetSfgRawMaterial): Observable<T> {
    return this.http.getCallByParams(APIConstant.getSfgRawMaterial, payload);
  }
  getStorageLocation<T>(payload: GetStorageLocation): Observable<T> {
    return this.http.postMethod(APIConstant.getStorageLocation, payload);
  }

  

  // deleteReverse<T>(payload: DeleteMapping): Observable<T> {
  //   return this.http.deleteMethod(APIConstant.deleteReverse, payload);
  // }
}
