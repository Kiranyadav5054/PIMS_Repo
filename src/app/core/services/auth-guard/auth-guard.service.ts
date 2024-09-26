import { Injectable } from '@angular/core';
import { GlobalSharedService } from '../globalShared.service';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService {

  constructor(private authService: GlobalSharedService, private router: Router) {

  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // Check if user is logged in

    if (this.authService.getLoggedInUser() && this.authService.getJwtToken()) {
      const user = this.authService.getLoggedInUser();

      if (!user) {
        // If not logged in, redirect to login page
        this.authService.removeJwtToken();
        this.authService.removeUser();

        this.router.navigate(["auth"]);
        return false;
      }

      // Check if user's role matches the required role for the route
      // const requiredRole = route.data.role;
      // const userRole = user['accesscontrol'];
      // if (userRole !== requiredRole) {
      //   // If roles don't match, redirect to unauthorized page or show an error message
      //   this.router.navigate(['/session-loading']);
      //   return false;
      // }

      return true;
    }
    else {
      this.authService.removeJwtToken();
      this.authService.removeUser();

      this.router.navigate(["auth"]);
      return false;
    }

  }
}

