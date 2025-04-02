import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddMaterialMix, DeleteMix, UpdateMix } from '../model/material.model';

@Injectable({
  providedIn: 'root'
})
export class MaterialMixApiService {

  constructor(public http: HttpServiceService) { }

  getAllMaterialMix<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllMaterialMix);
  }

  addMaterialMix<T>(payload: AddMaterialMix): Observable<T> {
    return this.http.postMethod(APIConstant.addMaterialMix, payload);
  }

  updateMaterialMix<T>(payload: UpdateMix): Observable<T> {
    return this.http.putMethod(APIConstant.updateMaterialMix, payload);
  }

  deleteMaterialMix<T>(payload: DeleteMix): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteMaterialMix, payload);
  }

  getAllMaterialMixByParam<T>(payload){
    return this.http.getCallByParams(APIConstant.getAllMaterialMix,payload)
  }
}
