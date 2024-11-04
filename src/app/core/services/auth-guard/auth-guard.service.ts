import { Injectable } from '@angular/core';
import { GlobalSharedService } from '../globalShared.service';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { NgxPermissionsService } from 'ngx-permissions';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService {

  constructor(private authService: GlobalSharedService, private router: Router, public permission: NgxPermissionsService) {

  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // Check if user is logged in

    if (this.authService.getLoggedInUser() && this.authService.getAccessToken()) {
      const user = this.authService.getLoggedInUser();
      const user_role = user?.role;



      if (user && user_role) {
        // If User Detaisl and Role Is available

        // Check if user's role matches the required role for the route
        const requiredAccess = route.data.access;
        if (requiredAccess) {
          this.permission.hasPermission(requiredAccess).then(hasPermission => {
            if (hasPermission) {
              return true;
            } else {
              this.router.navigate(['auth/access']);
              return false;
            }
          });
        }

        return true;


      }
      else {

        this.authService.clearUser();

        this.router.navigate(["auth"]);
        return false;
      }




    }
    else {
      this.authService.clearUser();
      this.router.navigate(["auth"]);
      return false;
    }

  }
}

