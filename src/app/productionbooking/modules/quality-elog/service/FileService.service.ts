import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Injectable({
  providedIn: 'root'
})
export class FileService {
//   private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient,private globalService: GlobalSharedService) { }

  downloadCoalTemplate() {
    const headers = new HttpHeaders({
        'Authorization': 'Bearer ' + this.globalService.getJwtToken(),
        'Content-Type': 'application/json'
      });
    return this.http.get(`${APIConstant.baseUrl}downloadCoalTemplate`, { responseType: 'blob',headers:headers });
  }
  downloadMaterialTemplate() {
    const headers = new HttpHeaders({
        'Authorization': 'Bearer ' + this.globalService.getJwtToken(),
        'Content-Type': 'application/json'
      });
    return this.http.get(`${APIConstant.baseUrl}downloadMaterialTemplate`, { responseType: 'blob',headers: headers });
  }
}