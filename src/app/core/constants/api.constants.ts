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
  public static ad_login = 'api/v1/auth/login';
  public static logout = 'auth-api/v1/logout';

  //Roles
  public static getRole = 'api/v1/user/getAllRoles';
  public static addRole = 'api/v1/user/addRole';
  public static updateRole = 'api/v1/user/updateRole';
  public static deleteRole = 'api/v1/user/deleteRole';

  //Access
  public static getAccess = 'api/v1/auth/access/getAccessList';
  public static getPlantWiseAccess ='api/v1/auth/access/getPlantUserAccess'
  public static manageAccess = 'api/v1/auth/access/updateAccessList';


  //Users
  public static getUsers = 'api/v1/user/getAllUsers';
  public static addUsers = 'api/v1/user/createUser';
  public static updateUsers = 'api/v1/user/updateUser';
  public static deleteUser = 'api/v1/user/deleteUser';

  //Plant
  public static getPlants = 'api/v1/plant/getAllPlants';
  public static addPlant = 'api/v1/plant/createPlant';
  public static updatePlant = 'api/v1/plant/updatePlant';
  public static updatePlantSelection = 'api/v1/plant/updatePlantSelection';
  public static deletePlant = 'api/v1/plant/deletePlant';

  public static getPlantsMapping = 'api/v1/plantUserMapping/getAllPlantUserMapping';
  public static addPlantMapping = 'api/v1/plantUserMapping/createPlantUserMapping';
  public static updatePlantMapping = 'api/v1/plantUserMapping/updatePlantUserMapping';
  public static deletePlantMapping= 'api/v1/plantUserMapping/deletePlantUserMapping';

  public static getPlantsStatus = 'api/v1/plant/status/getOnLineOfflinePlant';

  //Locations
  public static getLocation = 'api/v1/location/getAllLocations';
  public static addLocation = 'api/v1/location/addLocation';
  public static updateLocation = 'api/v1/location/updateLocation';
  public static deleteLocation = 'api/v1/location/deleteLocation';

  //Lines
  public static getLines = 'api/v1/line/getAllLines';
  public static addLine = 'api/v1/line/createLine';
  public static updateLine = 'api/v1/line/updateLine';
  public static deleteLine = 'api/v1/line/deleteLine';

  //Section
  public static getSectionType = 'api/v1/section/getAllSectionTypes';
  public static addSectionType = 'api/v1/section/createSectionType';
  public static updateSectionType = 'api/v1/section/updateSectionType';
  public static deleteSectionType = 'api/v1/section/deleteSectionType';

  public static getSectionMaster = 'api/v1/section/getAllSections';
  public static addSectionMaster = 'api/v1/section/createSection';
  public static updateSectionMaster = 'api/v1/section/updateSection';
  public static deleteSectionMaster = 'api/v1/section/deleteSection';

  //Resource
  public static getAllResourceType = 'api/v1/resource/type/getResourceType';
  public static getAllResource = 'api/v1/resource/getAllResources';
  public static addResource = 'api/v1/resource/addResource';
  public static updateResource = 'api/v1/resource/updateResource';
  public static deleteResource= 'api/v1/resource/deleteResource';

  //Material
   public static getAllMaterial = 'api/v1/material/getAllMaterials';
  public static getAllMaterialType = 'api/v1/material/getAllMaterialType';
  public static addMaterial = 'api/v1/material/createMaterial';
  public static updateMaterial = 'api/v1/material/updateMaterial';
  public static deleteMaterial= 'api/v1/material/deleteMaterial';
  public static getMaterialBySectionId = 'api/v1/material/getMaterialBySectionId/getMaterialBySectionId';

  //Material Mapping
  public static getAllMaterialMapping = 'api/v1/resource/material/getAllMapping';
  public static addMaterialMapping = 'api/v1/resource/material/addMapping';
  public static updateMaterialMapping = 'api/v1/resource/material/updateMapping';
  public static deleteMaterialMapping= 'api/v1/resource/deleteMapping';

  //Material Mix
  public static getAllMaterialMix = 'api/v1/materialMix/getAllMaterialMix';
  public static addMaterialMix = 'api/v1/materialMix/createMaterialMix';
  public static updateMaterialMix = 'api/v1/materialMix/updateMaterialMix';
  public static deleteMaterialMix= 'api/v1//materialMix/deleteMaterialMix';


  //Bom
  public static getBoms = 'api/v1/bom/getAllBoms';
  public static addBom = 'api/v1/bom/createBom';
  public static updateBom = 'api/v1/bom/updateBom';
  public static deleteBom = 'api/v1/bom/deleteBom';

  //Factor
  public static getFactors = 'api/v1/factor/getAllFactors';
  public static getFactorValue = 'api/v1/factor/getFactorValue';
  public static addFactor = 'api/v1/factor/createFactor';
  public static updateFactor = 'api/v1/factor/updateFactor';
  public static deleteFactor = 'api/v1/factor/deleteFactor';

  //Stoppage Tph
  public static getAllStoppageTph = 'api/v1/stoppage/getAllStoppage';
  public static addStoppageTph = 'api/v1/stoppage/createStoppage';
  public static updateStoppageTph = 'api/v1/stoppage/updateStoppage';
  public static deleteStoppageTph= 'api/v1/stoppage/deleteStoppage';

  //Formula 
  public static getAllFormula = 'api/v1/powerCalculation/formulaList';
  public static addFormula = 'api/v1/powerCalculation/addFormula';
  public static updateFormula = 'api/v1/powerCalculation/updateFormula';
  public static deleteFormula= 'api/v1/formula/deleteFormula';


  //Booking
  public static booking= 'api/v1/booking';
  public static bookingCement= 'api/v1/booking/cement/getBooking';
  public static advancedBookingCement= 'api/v1/cement/getAdvanceBooking';
  public static bookingClinker= 'api/v1/booking/clinker/getBooking';


  //Booking
  public static powerBooking= 'api/v1/power/booking';
  public static powerBookingDg = 'api/v1/power/booking/dg';
  


  //Silo Level Elog
  public static getAllSiloResource = 'api/v1/siloLevelElog/getAllSiloResource';
  public static getAllSiloLevelElog = 'api/v1/siloLevelElog/getAllSiloElog';
  public static addSiloLevelElog = 'api/v1/siloLevelElog/createSiloElog';
  public static updateSiloLevelElog = 'api/v1/siloLevelElog/updateSiloElog';
  public static deleteSiloLevelElog= 'api/v1/siloLevelElog/deleteSiloElog';

  //QualityElog
  public static uploadQualityElogMaterial = 'api/v1/qualityElog/materialMoistureData'
  public static uploadQualityElogCoal = 'api/v1/qualityElog/coalMoistureData'
  public static getAllCoalMoistureData = 'api/v1/qualityElog/getAllCoalMoistureData';
  public static getAllMaterialMoistureData = 'api/v1/qualityElog/getAllMaterialMoistureData';
  public static downloadMaterialTemplate = 'downloadMaterialTemplate';//api/v1/qualityElog/
  public static downloadCoalTemplate = 'downloadCoalTemplate';

  //Material Weighing Elog
  // public static getAllMaterialWeighingElog = 'api/v1/materialWeighingElog/getAllWeighingElogs';
  public static getAllMaterialWeighingElog = 'api/v1/materialWeighingElog/getOpcDataForWeighing';
  public static addMaterialWeighingElog = 'api/v1/materialWeighingElog/createMaterialWeighingElogs';
  public static updateMaterialWeighingElog = 'api/v1/materialWeighingElog/updateMaterialWeighingElogs';
  public static deleteMaterialWeighingElog= 'api/v1/materialWeighingElog/deleteMaterialWeighingElogs';

   //Material Weighing Elog New
  // public static getAllMaterialWeighingElog = 'api/v1/materialWeighingElog/getAllWeighingElogs';
  public static getAllMaterialWeighingElogNew = 'api/v1/materialWeighingElog/new/getMaterialWeighingNew';//'api/v1/materialWeighingElog/getOpcDataForWeighing';
  public static addMaterialWeighingElogNew = 'api/v1/materialWeighingElog/createMaterialWeighingElogs';
  public static updateMaterialWeighingElogNew = 'api/v1/materialWeighingElog/updateMaterialWeighingElogs';
  public static deleteMaterialWeighingElogNew= 'api/v1/materialWeighingElog/deleteMaterialWeighingElogs';

   //Silo all Elog
  public static getAllSiloAllElog = 'api/v1/siloLevelElog/bulkEdit/getSiloRecords';
  public static addSiloAllElog = 'api/v1/materialWeighingElog/createSiloAllElogs';
  public static updateSiloAllElog = 'api/v1/siloLevelElog/bulkEdit/editSiloRecords';
  public static deleteSiloAllElog= 'api/v1/materialWeighingElog/deleteSiloAllElogs';

  //Production Version
  public static getProductionVersion = 'api/v1/productionVersion/getProductionVersionData';

  //SEND TO SAP
  public static sendtoSAP = 'api/v1/booking/save';
  public static sendCementToSAP = 'api/v1/cement/saveAdvanceBooking';

  //SEND TO SAP FOR CEMENT FLUSHING
  public static sendAllDataToSAP = 'api/v1/cement/saveCementFlushing';

  //GET DATA (ACTIVITY FLUSHING)
  public static getAllProductionData = 'api/v1/cement/getActivityBackFlush';
  public static sendActDataToSAP = 'api/v1/cement/saveActivityBackFlush';

  //GET DATA (COMPONENT FLUSHING)
  public static getAllProdData =  'api/v1/cement/getComponentBackFlush';
  public static sendCompDataToSAP = 'api/v1/cement/saveComponentBackflush';

  //SEND TO SAP Power booking
  public static sendtoSAPPower = 'api/v1/power/booking/save';
  public static sendtoSAPPowerSolar = 'api/v1/power/booking/solar';

  //DG POWER SEND TO SAP
  public static powerBookingDgToSAP = 'api/v1/power/booking/savepowerdg'

  //GET DATA FOR FROM MATERIAL
  public static getDataFromMaterial = 'api/v1/cement/getCementFlushing';

  //Material Weighing Elog api/v1/sapMigo/sendMigoDataToSap/501
  
  public static getStorageLocation = 'api/v1/sapMigo/getStorageLocation';
  public static getMigoQuantity = 'api/v1/sapMigo/getQuantity';
  public static getMigoCostCenter = 'api/v1/sapMigo/getCostCenter';
  public static getSfgRawMaterial = 'api/v1/sapMigo/getSfgRawMaterial';
  
  public static getAllMigo = 'api/v1/sapMigo/getMigoDataSapResponse';
  public static addMigo201 = 'api/v1/sapMigo/sendMigoDataToSap/201';
  public static addMigo309 = 'api/v1/sapMigo/sendMigoDataToSap/309';
  public static addMigo501 = 'api/v1/sapMigo/sendMigoDataToSap/501';
  public static addMigo502 = 'api/v1/sapMigo/sendMigoDataToSap/502';
  public static addMigo512 = 'api/v1/sapMigo/sendMigoDataToSap/512';


  public static updateMigo = 'api/v1/materialWeighingElog/updateMigos';
  public static deleteMigo= 'api/v1/materialWeighingElog/deleteMigos';

  //notification API
  public static getAllNotification = 'api/v1/notification/getAllNotification';
  public static newNotification = 'api/v1/notification/newNotification';
  public static notificationRead = 'api/v1/notification/notificationRead';
  public static approveNotification = 'api/v1/notification/approveNotification';
  public static rejectNotification = 'api/v1/notification/rejectNotification';


  //DOWNLOAD DAILY REPORT
  public static downloadDailyReport = 'api/v1/report/productionReport'; 
  
  //DOWNLOAD CONSUMPTION REPORT
  public static downloadConsumptionReport = 'api/v1/report/consumptionReport';

  //DOWNLOAD DRIVEWISEPOWER REPORT
  public static downloadDriveWiseReport = 'api/v1/report/driveWiseReport';

  public static tagWiseReport = 'api/v1/report/tagWiseReport';
  // public static autoManualReport = 'api/v1/report/autoManualReport';
  public static autoManualReport = 'api/v1/report/dayWiseAutoManualReport';
  public static powerManualTagReport = 'api/v1/report/powerManualTagReport';

  //EMS GET API
  public static emsGetData = 'api/v1/emsMeter';
  public static emsCementGetData = 'api/v1/emsMeter/cement';
  public static saveEmsData = 'api/v1/emsMeter/updateEmsMeter';

  //DATA SYNC
  public static getMaterialSync = 'api/v1/material/cronForSapMaterialData';
  public static getBomSync = 'api/v1/bom/getSapBomData';
  public static getRateRoutingSync = 'api/v1/bom/getSapRateRoutingData';
  public static getProductionVersionSync = 'api/v1/productionVersion/getSapProductionData';
  public static getFinalSync = 'api/v1/bom/deleteAllOldData';
  

  //Reverse Selected Document 
  public static getAllReverseDoc = 'api/v1/reverse/reverseDocuments';
  public static postReverseDoc = 'api/v1/reverse/sapReverseResponse'

  //section mapping
  public static getSectionMapping = 'api/v1/sectionMaterialMapping/getAllMapping';
  public static addSectionMapping = 'api/v1/sectionMaterialMapping/NewMapping';
  public static updateSectionMapping = 'api/v1/sectionMaterialMapping/updateMapping';
  public static deleteSectionMapping = 'api/v1/sectionMaterialMapping/deleteMapping/deleteMapping';

  //Stoppage Material
  public static getStoppageMaterials = 'api/v1/stoppageMaterial/getAllstoppageMaterial';
  public static addStoppageMaterials = 'api/v1/stoppageMaterial/NewStoppageMaterial';
  public static updateStoppageMaterial = 'api/v1/stoppageMaterial/updateStoppageMaterial';
  public static deleteStoppageMaterial= 'api/v1/stoppageMaterial/deleteStoppageMaterial';
  public static getWorkCenter = 'api/v1/stoppageMaterial/getWorkCenter';

  //Production Tag Master
  public static getProductionMaster = 'api/v1/productionMaster/getProductionMasterByPlantId';
  public static addProductionTag = 'api/v1/productionMaster/addProductionTag';
  public static updateProductionTag = 'api/v1/productionMaster/updateProductionTag';
  public static deleteProductionTag= 'api/v1/productionMaster/deleteProductionTag';

  //EMS Tag Master
  public static getEmsTagMaster = 'api/v1/emsTagMaster/getEmsTagMasterByPlantId';
  public static addEmsTagMaster = 'api/v1/emsTagMaster/addEmsTagMaster';
  public static updateEmsTagMaster= 'api/v1/emsTagMaster/updateEmsTagMaster';
  public static deleteEmsTagMaster= 'api/v1/emsTagMaster/deleteEmsTagMaster';

   //BIS norms 
   public static getSfgMaterial = 'api/v1/bisNorms/getSfgMaterialByPlantId';
   public static getAllBisNorms = 'api/v1/bisNorms/getAllBisNorms';
    public static addBisNorms = 'api/v1/bisNorms/addBisNorms';
   public static updateBisNorms= 'api/v1/bisNorms/updateBisNorms';
   public static deleteBisNorms= 'api/v1/bisNorms/deleteBisNorms';
   public static getBisDataByPlantAndMaterial= 'api/v1/bisNorms/getBisDataByPlantAndMaterial';
 
} //end of 'api' block