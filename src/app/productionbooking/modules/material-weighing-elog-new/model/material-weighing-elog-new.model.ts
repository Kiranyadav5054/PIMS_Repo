export interface GetAllMaterial {

}
export interface GetMaterialWeighingElogNew {
    "plantId": number,
    "sectionId": number,
    "bookingDate":string,
    "bookingMaterial":number,
    "productionVersion":string,
    "workCenter":string,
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