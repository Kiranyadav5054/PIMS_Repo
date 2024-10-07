export interface GetAllMaterial {

}

export interface AddMaterialMix {
    "fkPlantId": number,
    "fkLineId": number,
    "fkSectionId": number,
    "fkResourceId": number,
    "fkMaterialId": number,
    "percentError": number,
    "fromDateTime": string,
    "toDateTime": string,
    "isActive": boolean
}

export interface UpdateMix {
    "resourceMaterialId":number,
    "fkPlantId": number,
    "fkLineId": number,
    "fkSectionId": number,
    "fkResourceId": number,
    "fkMaterialId": number,
    "percentError": number,
    "fromDateTime": string,
    "toDateTime": string,
    "isActive": boolean
}

export interface DeleteMix {
    "resourceMaterialId": number
}