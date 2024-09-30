import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddLocation, DeleteLocation, GetLocation, UpdateLocation } from '../model/location.model';

@Injectable({
  providedIn: 'root'
})
export class LocationApiService {

  constructor(public http : HttpServiceService) 
  { }

  getAll<GetLocation>():Observable<GetLocation>
  {
    return this.http.getCall(APIConstant.getLocation);
  }

  add<T>(location:AddLocation):Observable<T>
  {
    return this.http.postMethod(APIConstant.addLocation,location);
  }

  update<T>(location:UpdateLocation):Observable<T>{
    return this.http.putMethod(APIConstant.updateLocation,location);
  }

  delete<T>(location:DeleteLocation):Observable<T>{
    return this.http.deleteMethod(APIConstant.deleteLocation,location);
  }
}
