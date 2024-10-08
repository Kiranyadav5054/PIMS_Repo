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
}

export interface UpdateMix {
    "materialMixId":number,
    "plantId": number,
    "lineId": number,
    "consumptionMaterialId": number,
    "bookingMaterialId": number,
    "mixName": number,
    "materialId": number,
    "proportion": string,
}

export interface DeleteMix {
    "materialMixId": number,
    "deletedBy":number
}