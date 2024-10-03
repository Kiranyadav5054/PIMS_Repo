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
    return this.http.getCall(APIConstant.getAllMaterial);
  }

  addMaterialMapping<T>(section: AddMaterialMapping): Observable<T> {
    return this.http.postMethod(APIConstant.addMaterial, section);
  }

  updateMaterialMapping<T>(section: UpdateMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updateMaterial, section);
  }

  deleteMaterialMapping<T>(section: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteMaterial, section);
  }
}
