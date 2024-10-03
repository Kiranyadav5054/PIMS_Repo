export interface GetAllResource {

}

export interface AddResource {
    "resourceName": string,
    "sapWorkCenter": string,
    "sapCostCenter": string,
    "fkSectionId": number,
    "fkPlantId": number,
    "fkLineId": number,
    "isActive": true
}

export interface UpdateResource {
    "resourceId": number,
    "resourceName": string,
    "sapWorkCenter": string,
    "sapCostCenter": string,
    "fkSectionId": number,
    "fkPlantId": number,
    "fkLineId": number,
    "isActive": true
}

export interface DeleteResource {
    "resourceId": number
}