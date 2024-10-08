export interface GetAllMaterial {

}

export interface AddMaterialMix {
    "plantId": number,
    "lineId": number,
    "consumptionMaterialId": number,
    "bookingMaterialId": number,
    "mixName": number,
    "materialId": number,
    "proportion": string,
    "isActive": boolean
}

export interface UpdateMix {
    "resourceMaterialId":number,
    "plantId": number,
    "lineId": number,
    "consumptionMaterialId": number,
    "bookingMaterialId": number,
    "mixName": number,
    "materialId": number,
    "proportion": string,
    "isActive": boolean
}

export interface DeleteMix {
    "materialMixId": number,
    "deletedBy":number
}