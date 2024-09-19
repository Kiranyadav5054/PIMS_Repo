import { environment } from "src/environments/environment";

/**
 * This file contains endpoint constants.
 */
export class APIConstant {
  //!Base URL Start
  public static baseUrl = environment.apiUrl; //? for Stagging.
  public static baseUrlAuth = environment.authApiUrl;

  //Auth
  public static login = 'auth-api/v1/login';
  public static logout = 'auth-api/v1/logout';

  
} //end of 'api' block