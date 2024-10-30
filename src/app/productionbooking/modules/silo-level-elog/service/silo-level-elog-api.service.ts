import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddSiloLevelElog, DeleteMapping, UpdateMapping } from '../model/silo-level-elog.model';

@Injectable({
  providedIn: 'root'
})
export class SiloLevelElogApiService {

  constructor(public http: HttpServiceService) { }

  getAllSiloLevelElog<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllSiloLevelElog);
  }

  getAllResourceParams<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllSiloResource,payload);
  }

  addSiloLevelElog<T>(payload: AddSiloLevelElog): Observable<T> {
    return this.http.postMethod(APIConstant.addSiloLevelElog, payload);
  }

  updateSiloLevelElog<T>(payload: UpdateMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updateSiloLevelElog, payload);
  }

  deleteSiloLevelElog<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteSiloLevelElog, payload);
  }
}
