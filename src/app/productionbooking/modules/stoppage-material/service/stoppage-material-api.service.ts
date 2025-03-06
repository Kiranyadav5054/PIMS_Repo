import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddStoppageMaterial, DeleteStoppageMaterial, GetStoppageMaterial, UpdateStoppageMaterial } from '../model/stoppage-material.model';

@Injectable({
  providedIn: 'root'
})
export class StoppageMaterialApiService {

  constructor(public http : HttpServiceService) 
  { }

  getAll<GetStoppageMaterial>():Observable<GetStoppageMaterial>
  {
    return this.http.getCall(APIConstant.getStoppageMaterials);
  }

  getAllMaterialParams<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getStoppageMaterials,payload);
  }
  
  getAllParam<GetStoppageMaterial>(params):Observable<GetStoppageMaterial>
  {
    return this.http.getCallByParams(APIConstant.getStoppageMaterials,params);
  }

  add<T>(unit:any):Observable<T>
  {
    return this.http.postMethod(APIConstant.addStoppageMaterials,unit);
  }

  update<T>(unit:any):Observable<T>{
    return this.http.putMethod(APIConstant.updateStoppageMaterial,unit);
  }

  delete<T>(unit:any):Observable<T>{
    return this.http.deleteMethod(APIConstant.deleteStoppageMaterial,unit);
  }

  getWorkCenter<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getWorkCenter,payload);
  }
}
