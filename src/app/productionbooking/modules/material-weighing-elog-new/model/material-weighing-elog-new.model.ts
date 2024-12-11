export interface GetAllMaterial {

}
export interface GetMaterialWeighingElogNew {
    "plantId": number,
    "lineId": number,
    "sectionId": number,
    "bookingDate":string,
}
export interface AddMaterialWeighingElogNew {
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
    "quantity": number,
    "calculatedQuantity": number,
}

export interface DeleteMapping {
    "materialWeighingId": number
}