export interface GetAllMaterial {

}

export interface AddStoppageTph {
    "plantId": number,
    "lineId": number,
    "sectionId": number,
    "resourceId": number,
    "runStopTag": string,
    "workCenter": number,
    "tphTag": string,
    "relatedTph": number,
    "tphTheashold":number,
    "isActive": boolean
}

export interface UpdateMapping {
    "stoppageId":number,
    "plantId": number,
    "lineId": number,
    "sectionId": number,
    "resourceId": number,
    "runStopTag": string,
    "workCenter": number,
    "tphTag": string,
    "relatedTph": number,
    "tphTheashold":number,
    "isActive": boolean
}

export interface DeleteMapping {
    "stoppageId": number
}