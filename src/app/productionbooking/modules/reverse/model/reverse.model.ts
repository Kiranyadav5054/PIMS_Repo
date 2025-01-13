export interface GetAllMaterial {

}
export interface GetMigo {
}
export interface GetStorageLocation{
    "materialId": number,
    "plantId": number,
    "createdBy":number
}
export interface GetMigoQuantity{
    "bookingDate": string,
    "plantId": number,
    // "sectionId":number,
    "cost_center":number,
}
export interface GetMigoCostCenter{
    "plantId": number,
}
export interface GetSfgRawMaterial{
    "fk_plant_id":number,
}
export interface AddMigo {
    "docDate":string,
    "pstngDate":string,
    "headerTxt":string,
    "grGislipno":string,
    // "item":Object,
    "matnr":number,
    "plant": number,
    "stgeLoc":string,
    "moveType":string,
    "entryQnt": number,
    "itemText":string,
    "grRcpt":string,
    "moveMat"?:number|string,
    "movePlant"?:number|string,
    "moveStloc":string,
    "costcenter":string,
    "glAccount":string,
}

export interface UpdateMapping {
    "migoId":number,
    "entryQnt": number,
    "calculatedQuantity": number,
}

export interface DeleteMapping {
    "migoId": number
}