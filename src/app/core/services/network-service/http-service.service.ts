import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { retry, shareReplay, timeout } from "rxjs/operators";
import { APIConstant } from '../../constants/api.constants';
import { GlobalSharedService } from '../globalShared.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class HttpServiceService {

  baseUrl = APIConstant.baseUrl;
  baseUrlAuth = APIConstant.baseUrlAuth;
  securityToken;

  private excludeURL: string[] = [
    APIConstant.login,
    APIConstant.logout
  ]

  userDetails ;
  constructor(public httpService: HttpClient, private globalService: GlobalSharedService) { }

  getUser(){
    return this.globalService.getLoggedInUser();
  }

  /**
   *
   * This function will call GET APIs.
   */

  getCallAuth(endPoint) {
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.globalService.getJwtToken(),
      'Content-Type': 'application/json'
    });
    return this.httpService.get<any>(this.baseUrl + endPoint, { headers: headers }).pipe(timeout(60000), retry(1))

  }//end of getMethod.

  getCall(endPoint) {
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.globalService.getJwtToken(),
      'Content-Type': 'application/json'
    });
    return this.httpService.get<any>(this.baseUrl + endPoint, { headers: headers }).pipe(timeout(60000), retry(1))

  }//end of getMethod.

  // timeout 5 minutes used for data sync
  getCallTimeout(endPoint) {
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.globalService.getJwtToken(),
      'Content-Type': 'application/json'
    });
    return this.httpService.get<any>(this.baseUrl + endPoint, { headers: headers }).pipe(timeout(300000), retry(1))

  }//end of getMethod.

  //added 5 minute timeout for data sync
  deleteMethodTimeout(endPoint: string, params) {
    // Retrieving the bearer token dynamically
    const token = this.globalService.getJwtToken();

    // Creating headers with Authorization header containing Bearer token
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
    
    // Constructing the complete URL with query parameters
    const url = this.baseUrl + endPoint ;
    return this.httpService.delete<any>(url, { headers: headers }).pipe(timeout(60000), retry(1))
  }//end of putMethod

  postMethodAuth(endpoint, payload) {
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.globalService.getJwtToken(),
      'Content-Type': 'application/json'
    });
    // return this.httpService.post<any>(this.baseUrl + endpoint, payload).pipe(shareReplay(1));
    return this.httpService.post<any>(this.baseUrlAuth + endpoint, payload, { headers: headers }).pipe();
  }//end of postMethod

  postMethodPermsision(endpoint, payload) {
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.globalService.getJwtToken(),
      'Content-Type': 'application/json'
    });
    // return this.httpService.post<any>(this.baseUrl + endpoint, payload).pipe(shareReplay(1));
    return this.httpService.post<any>(this.baseUrl + endpoint, payload, { headers: headers }).pipe();
  }


  /**
   *
   * This function will call POST APIs.
   */
  postMethod(endpoint, payload, authToken?) {
    let headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.globalService.getJwtToken()
    });

    let options = { headers: headers };

    
    if (!this.excludeURL.some(url => endpoint == url)) {
      payload['createdBy'] = this.getUser()['user_id'];
    }

    if (payload instanceof FormData) {
      // If payload is FormData, set appropriate headers
      headers = new HttpHeaders({
        'Authorization': 'Bearer ' + this.globalService.getJwtToken()
      });
      options = { headers: headers };
    }

    return this.httpService.post<any>(this.baseUrl + endpoint, payload, options);
  }




  /**
   *
   * This function will call PUT APIs.
   */
  putMethod(endpoint, payload?, authToken?) {
    let headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.globalService.getJwtToken()
    });

    let options = { headers: headers };

    if (!this.excludeURL.some(url => endpoint == url)) {
      payload['updatedBy'] = this.getUser()['user_id'];
    }

    if (payload instanceof FormData) {
      // If payload is FormData, set appropriate headers
      headers = new HttpHeaders({
        'Authorization': 'Bearer ' + this.globalService.getJwtToken()
      });
      options = { headers: headers };
    }
    return this.httpService.put<any>(this.baseUrl + endpoint, payload, options).pipe()
  }//end of putMethod


  /**
   *
   * This function will call DELETE APIs.
   */
  deleteMethod(endPoint: string, params) {
    // Retrieving the bearer token dynamically
    const token = this.globalService.getJwtToken();

    // Creating headers with Authorization header containing Bearer token
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    // Appending query parameters to the URL
    let queryParams = '';

    if (!this.excludeURL.some(url => endPoint == url)) {
      params['deletedBy'] = this.getUser()['user_id'];
    }

    if (params) {
      queryParams = Object.keys(params).map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join('&');
    }

    // Constructing the complete URL with query parameters
    const url = this.baseUrl + endPoint + (queryParams ? `?${queryParams}` : '');
    return this.httpService.delete<any>(url, { headers: headers }).pipe(timeout(60000), retry(1))
  }//end of putMethod


  /**
 *
 * This function will call GET APIs with Payload.
 */
  getCallByParams(endPoint: string, params: any): Observable<any> {
    // Creating HTTP parameters with the correct format

    // Retrieving the bearer token dynamically
    const token = this.globalService.getJwtToken();

    // Creating headers with Authorization header containing Bearer token
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    // Appending query parameters to the URL
    let queryParams = '';
    if (params) {
      queryParams = Object.keys(params).map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join('&');
    }

    // Constructing the complete URL with query parameters
    const url = this.baseUrl + endPoint + (queryParams ? `?${queryParams}` : '');

    // Making the HTTP request with headers and parameters
    return this.httpService.get<any>(url, { headers: headers })
      .pipe(
        timeout(60000), // Adding timeout
        retry(1) // Adding retry mechanism
      );
  }
  getCallByParamsTimeout(endPoint: string, params: any): Observable<any> {
    // Creating HTTP parameters with the correct format

    // Retrieving the bearer token dynamically
    const token = this.globalService.getJwtToken();

    // Creating headers with Authorization header containing Bearer token
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    // Appending query parameters to the URL
    let queryParams = '';
    if (params) {
      queryParams = Object.keys(params).map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join('&');
    }

    // Constructing the complete URL with query parameters
    const url = this.baseUrl + endPoint + (queryParams ? `?${queryParams}` : '');

    // Making the HTTP request with headers and parameters
    return this.httpService.get<any>(url, { headers: headers })
      .pipe(
        timeout(300000), // Adding timeout
        retry(1) // Adding retry mechanism
      );
  }





}
