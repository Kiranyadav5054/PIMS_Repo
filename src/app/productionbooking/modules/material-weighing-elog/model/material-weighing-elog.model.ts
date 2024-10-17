export interface GetAllMaterial {

}
export interface GetMaterialWeighingElog {
    "plantId": number,
    "lineId": number,
    "sectionId": number,
    "bookingDate":string,
}
export interface AddMaterialWeighingElog {
    "plantId": number,
    "sectionId": number,
    "resourceId": number,
    "quantity": number,
    "uom": string,
    "calculatedQuantity": number,
    "error": number,
    "postingDate":string,
}

export interface UpdateMapping {
    "materialWeighingId":number,
    "plantId": number,
    "sectionId": number,
    "resourceId": number,
    "quantity": number,
    "uom": string,
    "calculatedQuantity": number,
    "error": number,
    "postingDate":string,
}

export interface DeleteMapping {
    "materialWeighingId": number
}