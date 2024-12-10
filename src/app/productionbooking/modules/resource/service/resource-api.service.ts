import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddResource, DeleteResource, UpdateResource } from '../model/resource.model';

@Injectable({
  providedIn: 'root'
})
export class ResourceApiService {

  constructor(public http: HttpServiceService) { }

  getAllResource<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllResource);
  }
  getAllResourceType<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllResourceType);
  }

  getAllResourceParams<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllResource,payload);
  }

  addResource<T>(resource: AddResource): Observable<T> {
    return this.http.postMethod(APIConstant.addResource, resource);
  }

  updateResource<T>(resource: UpdateResource): Observable<T> {
    return this.http.putMethod(APIConstant.updateResource, resource);
  }

  deleteResource<T>(resource: DeleteResource): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteResource, resource);
  }
}
