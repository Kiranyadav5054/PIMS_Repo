export interface GetAllMaterial {

}

export interface AddMaterialMapping {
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

export interface UpdateMapping {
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

export interface DeleteMapping {
    "resourceMaterialId": number
}