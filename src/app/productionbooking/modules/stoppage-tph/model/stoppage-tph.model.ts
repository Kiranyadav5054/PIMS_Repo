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
}

export interface DeleteMapping {
    "stoppageId": number
}