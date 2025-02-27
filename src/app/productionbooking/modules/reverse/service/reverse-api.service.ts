import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import {   } from '../model/reverse.model';

@Injectable({
  providedIn: 'root'
})
export class ReverseApiService {

  constructor(public http: HttpServiceService) { }

  getAllReverseDoc<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllReverseDoc, payload);
  }
  
  postReverseDoc<T>(payload): Observable<T> {
    return this.http.postMethod(APIConstant.postReverseDoc, payload);
  }

  

  // deleteReverse<T>(payload: DeleteMapping): Observable<T> {
  //   return this.http.deleteMethod(APIConstant.deleteReverse, payload);
  // }
}
