import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddRole, DeleteRole, GetRole, UpdateRole } from '../model/role.model';

@Injectable({
  providedIn: 'root'
})
export class RoleApiService {

  constructor(public http : HttpServiceService) 
  { }

  getAll<GetRole>():Observable<GetRole>
  {
    return this.http.getCall(APIConstant.getRole);
  }

  getRoleAccess<GetRole>(params):Observable<GetRole>
  {
    return this.http.getCallByParams(APIConstant.getAccess,params);
  }

  getPlantWiseAccess<GetRole>(params):Observable<GetRole>
  {
    return this.http.getCallByParams(APIConstant.getPlantWiseAccess,params);
  }

  add<T>(role:AddRole):Observable<T>
  {
    return this.http.postMethod(APIConstant.addRole,role);
  }

  update<T>(role:UpdateRole):Observable<T>{
    return this.http.putMethod(APIConstant.updateRole,role);
  }

  updateAccess<T>(access):Observable<T>{
    return this.http.postMethod(APIConstant.manageAccess,access);
  }

  delete<T>(role:DeleteRole):Observable<T>{
    return this.http.deleteMethod(APIConstant.deleteRole,role);
  }
}
