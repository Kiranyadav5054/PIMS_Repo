import { Injectable } from "@angular/core";
import { User } from "../interfaces/user.model";
import { CookieService } from 'ngx-cookie';
import * as moment from "moment";
import { DatePipe } from "@angular/common";

@Injectable({
    providedIn: 'root'
})
export class GlobalSharedService {
    TOKEN: string = 'token';
    loggedInUser: User;
    TOKEN_KEY: string = "jwtToken";
    currentURL: string = '';
    USERDETAILS: string = 'user';



    constructor(private cookie: CookieService, public datepipe: DatePipe) {
        this.currentURL = window.location.href;
        if (this.currentURL) {

            let urlSplitArray = this.currentURL.split("/");
            this.currentURL = urlSplitArray[2];
        } //end of if condition checking for the presence of url
    }


    getLoggedInUser() {

        //!Worked with AD and JWT
        // let userDetails = "user";        
        try {
            return this.cookie.hasKey(this.USERDETAILS)
                ? JSON.parse(this.cookie.get(this.USERDETAILS))
                : null;
        }
        catch {
            return null;
        }


    } //end of 'getLoggedInUser'

    getUserAccess() {

        //!Worked with AD and JWT
        // let userDetails = "user";        
        try {
            return this.cookie.hasKey('access')
                ? JSON.parse(this.cookie.get('access'))
                : null;
        }
        catch {
            return null;
        }


    } //end of 'getLoggedInUser'


    storeUserDataCookie(userdata) {
        this.cookie.put("user", JSON.stringify(userdata))
    }

    setLoggedInUser(user: User) {
        this.loggedInUser = user;
        let userDetailsPropertyName = this.currentURL + "_userDetails";
        sessionStorage.setItem(userDetailsPropertyName, JSON.stringify(user));
        this.cookie.put("user", JSON.stringify(user))
    } //end of 'setLoggedInUser'

    setUserAccess(access){
        this.cookie.put("access", JSON.stringify(access));
    }

    setJwtToken(token) {
        if (token)
            sessionStorage.setItem(this.currentURL + "_JWTToken", "" + token);
        this.cookie.put("access_token", token)

    } //end of 'setJwtToken'

    setJwtAcessToken(token) {
        if (token)
            sessionStorage.setItem(this.currentURL + "_JWTToken", "" + token);
        this.cookie.put("access_token", token)

    } //end of 'setJwtToken'

    getJwtToken() {
        return (this.cookie.get("access_token"));
    } //end of 'getJwtToken'

    getAccessToken() {
        return (this.cookie.get("access_token"));
    } //end



    clearUser() {
        sessionStorage.clear();
        this.cookie.removeAll();
        this.cookie.remove("connect.sid");
        localStorage.clear();
    }

} 
