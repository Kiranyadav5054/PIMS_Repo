

export interface GetBom {
    bomId:number,
    materialId: number,
    plantId: number,
    bomUsg:string,
    altBom:number,
    validFrom:'2024-09-24T03:46:22.000Z',
    baseQuantity:number,
    uom:string,
    bomSt:string,
    component:number,
    ict:string,
    item:string,
    uom2:string,
    quantity:number,
    PrLoc:string,
    isActive:boolean
}

export interface AddBom {
    materialId: number,
    plantId: number,
    bomUsg:string,
    altBom:number,
    validFrom:'2024-09-24T03:46:22.000Z',
    baseQuantity:number,
    uom:string,
    bomSt:string,
    component:number,
    ict:string,
    item:string,
    uom2:string,
    quantity:number,
    PrLoc:string,
    isActive:boolean
}

export interface UpdateBom {
    bomId:number,
    materialId: number,
    plantId: number,
    bomUsg:string,
    altBom:number,
    validFrom:'2024-09-24T03:46:22.000Z',
    baseQuantity:number,
    uom:string,
    bomSt:string,
    component:number,
    ict:string,
    item:string,
    uom2:string,
    quantity:number,
    PrLoc:string,
    isActive:boolean
}

export interface DeleteBom {
    bomId:number
}

