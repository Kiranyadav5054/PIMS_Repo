import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddMaterial, DeleteMaterial, UpdateMaterial } from '../model/material.model';

@Injectable({
  providedIn: 'root'
})
export class MaterialApiService {

  constructor(public http: HttpServiceService) { }

  getAllMaterial<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllMaterial);
  }

  getAllMaterialParams<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllMaterial,payload);
  }

  getMaterialType<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllMaterialType);
  }

  addMaterial<T>(section: AddMaterial): Observable<T> {
    return this.http.postMethod(APIConstant.addMaterial, section);
  }

  updateMaterial<T>(section: UpdateMaterial): Observable<T> {
    return this.http.putMethod(APIConstant.updateMaterial, section);
  }

  deleteMaterial<T>(section: DeleteMaterial): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteMaterial, section);
  }

  getAllMaterialBySectionParams<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getMaterialBySectionId,payload);
  }
}
