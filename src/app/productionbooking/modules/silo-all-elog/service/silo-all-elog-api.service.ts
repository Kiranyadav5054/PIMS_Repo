import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddSiloAllElog, DeleteMapping, GetSiloAllElog, UpdateMapping } from '../model/silo-all-elog.model';

@Injectable({
  providedIn: 'root'
})
export class SiloAllElogApiService {

  constructor(public http: HttpServiceService) { }

  getAllSiloAllElog<T>(payload: GetSiloAllElog): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllSiloAllElog, payload);
  }

  addSiloAllElog<T>(payload: AddSiloAllElog): Observable<T> {
    return this.http.postMethod(APIConstant.addSiloAllElog, payload);
  }

  updateSiloAllElog<T>(payload: UpdateMapping): Observable<T> {
    return this.http.postMethod(APIConstant.updateSiloAllElog, payload);
  }

  deleteSiloAllElog<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteSiloAllElog, payload);
  }
}
