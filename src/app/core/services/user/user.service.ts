import { Injectable } from '@angular/core';
import { HttpServiceService } from '../network-service/http-service.service';
import { APIConstant } from '../../constants/api.constants';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { GlobalSharedService } from '../globalShared.service';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(
    private http: HttpServiceService,
    private globalService: GlobalSharedService,
    private router:Router,
    private cookie:CookieService
  ) 
  {

  }

  public login(formData) {
    return this.http.postMethod(APIConstant.login, formData).pipe(
      map((token) => {
        // store user details and jwt token in local storage to keep user logged in between page refreshes
        this.globalService.setJwtToken(token);
        return token;
      })
    )
  }

  login_redirect(): Observable<any> {
    return this.http.getCallAuth(APIConstant.ad_login);
  }

  logout(data: any) {
    return this.http.postMethodAuth(APIConstant.logout, data);
  }


  public registerUser(formData) {
    // return this.http.postMethod()
  }

  getUserPermissions(user: any) {
  }

  logoutUser()
  {
    sessionStorage.clear();
    this.cookie.removeAll();    
    // this.router.navigate(['login']);
  }
}
