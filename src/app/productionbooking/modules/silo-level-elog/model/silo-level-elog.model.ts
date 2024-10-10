export interface GetAllMaterial {

}

export interface AddSiloLevelElog {
    "plantId": number,
    "lineId": number,
    "sectionId": number,
    "resourceId": number,
    "quantity": number,
    "uom": string,
    "elogDate":string,
}

export interface UpdateMapping {
    "siloElogId":number,
    "plantId": number,
    "lineId": number,
    "sectionId": number,
    "resourceId": number,
    "quantity": number,
    "uom": string,
    "elogDate":string,
}

export interface DeleteMapping {
    "siloElogId": number
}