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

  add<T>(role:AddRole):Observable<T>
  {
    return this.http.postMethod(APIConstant.addRole,role);
  }

  update<T>(role:UpdateRole):Observable<T>{
    return this.http.putMethod(APIConstant.updateRole,role);
  }

  delete<T>(role:DeleteRole):Observable<T>{
    return this.http.deleteMethod(APIConstant.deleteRole,role);
  }
}
