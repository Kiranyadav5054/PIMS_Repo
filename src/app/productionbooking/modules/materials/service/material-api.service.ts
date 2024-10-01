import { Injectable } from '@angular/core';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddMaterial, AddMaterialMapping, DeleteMaterial, DeleteMaterialMapping, UpdateMaterial, UpdateMaterialMapping } from '../model/material.model';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';

@Injectable({
  providedIn: 'root'
})
export class MaterialApiService {

  constructor(public http: HttpServiceService) { }

  getAllMaterial<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getMaterials);
  }

  addMaterial<T>(material: AddMaterial): Observable<T> {
    return this.http.postMethod(APIConstant.addMaterial, material);
  }

  updateMaterial<T>(material: UpdateMaterial): Observable<T> {
    return this.http.putMethod(APIConstant.updateMaterial, material);
  }

  deleteMaterial<T>(material: DeleteMaterial): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteMaterial, material);
  }

}
