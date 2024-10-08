export interface GetAllMaterial {

}

export interface AddStoppageTph {
    "fkPlantId": number,
    "fkLineId": number,
    "fkSectionId": number,
    "fkResourceId": number,
    "runStopTag": number,
    "workCenter": number,
    "tphTag": string,
    "ratedTph": string,
    "tphTheashold":string,
    "isActive": boolean
}

export interface UpdateMapping {
    "resourceMaterialId":number,
    "fkPlantId": number,
    "fkLineId": number,
    "fkSectionId": number,
    "fkResourceId": number,
    "runStopTag": number,
    "workCenter": number,
    "tphTag": string,
    "ratedTph": string,
    "tphTheashold":string,
    "isActive": boolean
}

export interface DeleteMapping {
    "resourceMaterialId": number
}