export interface GetAllMaterial {

}
export interface GetFormula {
    "plantId": number,
    // "fk_line_id": number,
    "sectionId": number,
    // "elog_date": string,
}
export interface AddFormula {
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
    "formulaId" : number,
    "tagFormula":string,
    "tagDescription":string,
    // "sectionId":number,
    "updatedBy":number,
    "isActive":boolean
}

export interface DeleteMapping {
    "materialWeighingId": number
}