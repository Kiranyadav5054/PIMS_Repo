export interface GetAllMaterial {

}

export interface AddSiloLevelElog {
    "plantId": number,
    "lineId": number,
    "sectionId": number,
    "resourceId": number,
    "runStopTag": string,
    "workCenter": number,
}

export interface UpdateMapping {
    "stoppageId":number,
    "plantId": number,
    "lineId": number,
    "sectionId": number,
    "resourceId": number,
    "runStopTag": string,
    "workCenter": number,
}

export interface DeleteMapping {
    "stoppageId": number
}