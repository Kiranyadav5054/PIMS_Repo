export interface GetAllMaterial {

}
export interface GetSiloAllElog {
    "fk_plant_id": number,
    // "fk_line_id": number,
    "fk_section_id": number,
    "elog_date": string,
}
export interface AddSiloAllElog {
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
    "siloElogId":number,
    "quantity":number,
    "elogDate":string,
    "plantId":number,
    "sectionId":number,
    "updatedBy":1
}

export interface DeleteMapping {
    "materialWeighingId": number
}