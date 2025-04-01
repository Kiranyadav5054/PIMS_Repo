import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddMaterialMapping, DeleteMapping, UpdateMapping } from '../model/material.model';

@Injectable({
  providedIn: 'root'
})
export class MaterialMappingApiService {

  constructor(public http: HttpServiceService) { }

  getAllMaterialMapping<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllMaterialMapping);
  }

  addMaterialMapping<T>(payload: AddMaterialMapping): Observable<T> {
    return this.http.postMethod(APIConstant.addMaterialMapping, payload);
  }

  updateMaterialMapping<T>(payload: UpdateMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updateMaterialMapping, payload);
  }

  deleteMaterialMapping<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteMaterialMapping, payload);
  }

  getAllMaterialMappingByParams<T>(payload){
    return this.http.getCallByParams(APIConstant.getAllMaterialMapping,payload);
  }
}
