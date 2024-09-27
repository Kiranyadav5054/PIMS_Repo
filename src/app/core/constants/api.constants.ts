import { environment } from "src/environments/environment";

/**
 * This file contains endpoint constants.
 */
export class APIConstant {
  //!Base URL Start
  public static baseUrl = environment.apiUrl; //? for Stagging.
  public static baseUrlAuth = environment.authApiUrl;

  //Auth
  public static login = 'api/v1/auth/authJWT';
  public static logout = 'auth-api/v1/logout';

  //Roles
  public static getRole = 'api/v1/user/getAllRoles';
  public static addRole = 'api/v1/user/addRole';
  public static updateRole = 'api/v1/user/updateRole';


  //Users
  public static getUsers = 'api/v1/user/getAllUsers';
  public static addUsers = 'api/v1/user/createUser';
  public static updateUsers = 'api/v1/user/updateUser';

  //Locations
  public static getLocations = 'api/v1/location/getAllLocations';
  public static addLocation = 'api/v1/location/addLocation';
  public static updateLocation = 'api/v1/location/updateLocation';

  //Units
  public static getUnits = 'api/v1/unit/getAllUnits';
  public static addUnit = 'api/v1/unit/addUnit';
  public static updateUnit = 'api/v1/unit/updateUnit';
  public static deleteUnit = 'api/v1/unit/deleteUnit';

  
} //end of 'api' block