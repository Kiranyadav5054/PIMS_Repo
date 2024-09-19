import { Injectable } from "@angular/core";
import { User } from "../interfaces/user.model";
import { CookieService } from 'ngx-cookie';
import { BehaviorSubject } from "rxjs/internal/BehaviorSubject";
import { Observable } from "rxjs/internal/Observable";
import { Subject } from "rxjs/internal/Subject";
import { catchError } from "rxjs/operators";
import { throwError } from "rxjs";
import { APIConstant } from "../constants/api.constants";
import { HttpServiceService } from "./network-service/http-service.service";
import * as moment from "moment";
import { DatePipe } from "@angular/common";

@Injectable({
    providedIn: 'root'
})
export class GlobalSharedService {
    TOKEN: string = 'token';
    loggedInUser: User;
    TOKEN_KEY: string = "jwtToken";
    USER: string = "user";
    USERSHOW: string = "mail";
    service: string = 'service';
    userName: string;
    userShow: string;
    currentURL: string = '';
    USERDETAILS: string = 'userDetails';

    loadingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
    loading$: Observable<boolean> = this.loadingSubject.asObservable();
    private unitConverterSubject = new BehaviorSubject<any>(null);


    constructor(private cookie: CookieService, public datepipe: DatePipe) {
        this.currentURL = window.location.href;
        if (this.currentURL) {

            let urlSplitArray = this.currentURL.split("/");
            this.currentURL = urlSplitArray[2];
        } //end of if condition checking for the presence of url
    }



    formatDateTime(dateString: string): string {
        const tempDate = new Date();
        var date = this.datepipe.transform(new Date(dateString), 'dd/MM/yyyy HH:mm:ss a');
        let cValue = moment(dateString).subtract({ 'minutes': new Date().getTimezoneOffset() }).format('DD/MM/YYYY HH:mm:ss a');
        return date;
    }

    formatDateTimewithoutsubstract(dateString: string): string {
        let cValue = moment(dateString).format('DD/MM/YYYY HH:mm:ss a');
        return cValue;
    }

    formatDateTimePdfwithoutsubstract(dateString: string): string {
        let cValue = moment(dateString).format('DD/MM/YYYY HH:mm:ss');
        return cValue;
    }


    getLoggedInUser() {

        //! Worked With JWT

        //!Worked with AD
        let userDetails = "loggedInUserInfo";

        return this.cookie.hasKey(userDetails)
            ? JSON.parse(this.cookie.get(userDetails))
            : null;

    } //end of 'getLoggedInUser'

    getUserOrganisation() {
        let userDetailsPropertyName = this.currentURL + "_userDetails";
    }

    getLoggedInUserPermission() {
        let userDetailsPropertyName = this.currentURL + "_userDetails";

        let permission = JSON.parse(sessionStorage.getItem(userDetailsPropertyName));

        return permission['permissions'];
    }

    storeUserDataCookie(userdata) {
        this.cookie.put("loggedInUserInfo", JSON.stringify(userdata))
    }

    setLoggedInUser(user: User) {
        this.loggedInUser = user;
        let userDetailsPropertyName = this.currentURL + "_userDetails";
        sessionStorage.setItem(userDetailsPropertyName, JSON.stringify(user));
        this.cookie.put("loggedInUserInfo", JSON.stringify(user))
    } //end of 'setLoggedInUser'

    setLoggedInUserName(userName: string) {

        let userDetailsPropertyName = this.currentURL + "_userDetails";
        this.userName = userName;
        sessionStorage.setItem(userDetailsPropertyName, JSON.stringify(userName));
    } //end of 'setLoggedInUser'

    setLoggedInUserToShow(userShow: string): void {

        this.userShow = userShow;
        let userDetailsPropertyName = this.currentURL + "_mail";
        sessionStorage.setItem(this.USERSHOW, JSON.stringify(userShow));
        localStorage.setItem(userDetailsPropertyName, JSON.stringify(userShow));
    } //end of 'setLoggedInUser'

    getLoggedInUserToShow() {

        let userDetailsPropertyName = this.currentURL + "_mail";
        let userNameParamName = this.currentURL + "_userDetails";
        let userDetails = localStorage.getItem(userNameParamName);
        let userDetailsJSON = userDetails ? JSON.parse(userDetails) : {};
        localStorage.setItem(userDetailsPropertyName, '"' + userDetailsJSON.userName + '"')

        if (this.userShow) {
            return this.userShow;
        } else if (localStorage.getItem(userDetailsPropertyName)) {
            this.setLoggedInUserToShow(JSON.parse(localStorage.getItem(userDetailsPropertyName)));
            return this.userShow;
        } else {
            return null;
        }
    }




    setJwtToken(token) {
        if (token)
            sessionStorage.setItem(this.currentURL + "_JWTToken", "" + token);
        this.cookie.put("token", token)

    } //end of 'setJwtToken'

    getJwtToken() {
        return (this.cookie.get("token"));
    } //end of 'getJwtToken'


    removeUser() {

        let userDetailsPropertyName = this.currentURL + "_userDetails";
        sessionStorage.removeItem(userDetailsPropertyName);
        localStorage.removeItem(userDetailsPropertyName);
    } //end of 'removeUser'


    removeJwtToken() {

        sessionStorage.removeItem(this.currentURL + "_JWTToken");
    } //end of 'removeJwtToken'

    clearUser() {
        sessionStorage.clear();
        this.cookie.removeAll();
        this.cookie.remove("connect.sid");
        localStorage.clear();
    }

    setToken(token) {
        return this.cookie.put(this.TOKEN, token);
    }

    getToken() {
        
        let token = "token";

        return this.cookie.hasKey(token)
            ? JSON.parse(this.cookie.get(token))
            : null;
    }

    getUserId() {

        let userDetailsPropertyName = this.currentURL + "_userDetails";
        let checkSession = JSON.parse(sessionStorage.getItem(userDetailsPropertyName));

        return this.cookie.hasKey(this.USER)
            ? JSON.parse(this.cookie.get(this.USER))
            : checkSession;
    }

    setUser(user) {
        return this.cookie.put(this.USER, JSON.stringify(user));
    }

    getUserDetails() {
        return this.cookie.hasKey(this.USERDETAILS)
            ? JSON.parse(this.cookie.get(this.USERDETAILS))
            : null;
    }

    setUserDetails(userDetails) {
        return this.cookie.put(
            this.USERDETAILS,
            JSON.stringify(userDetails)
        );
    }

    isAdminRoleVisible() {
    } //end of 'isAdminRoleVisible'

} 
