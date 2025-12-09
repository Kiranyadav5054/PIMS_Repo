export function createBatchWiseSplitComponent(componentData): Promise<any[]> {

    return new Promise((resolve, reject) => {
        const newStock = [];

        for (let i = 0; i < componentData.length; i++) {
            let stockBatchArray = componentData?.[i]?.component_storage_location?.mstock;
            const requiredQty = componentData?.[i]?.finalQuantity;
            let remainingQty = requiredQty;
            let moisture = componentData?.[i]?.moisture;

            let unAvailableBatchIndex = 0;
            for (let j = 0; j < stockBatchArray.length && remainingQty > 0; j++) {

                const batchQuantity = stockBatchArray?.[j].clabs;
                let usedQty = Math.min(batchQuantity, remainingQty);
                let newItem = { ...componentData[i] };
                if( componentData?.[i]?.material=="SFG-POWER-COMMON" &&componentData?.[i]?.doubleRowflag==true ){
                    remainingQty = componentData?.[i]?.quantity;
                    usedQty = Math.min(batchQuantity, remainingQty);
                    let usedQty1 = Math.max(batchQuantity, componentData?.[i]?.finalQuantity);
                  
                newItem.quantity = usedQty1;
                newItem.selectedStorage = stockBatchArray[j];
                newItem.batch = stockBatchArray?.[j]?.charg;
                newItem.finalQuantity = Number((usedQty1 * (1 - (moisture / 100))).toFixed(3));
                newStock.push(newItem);

                remainingQty -= usedQty;
                unAvailableBatchIndex = j; //! Store Current Batch Index
                }
                else{

             //   let newItem = { ...componentData[i] };
                newItem.quantity = usedQty;
                newItem.selectedStorage = stockBatchArray[j];
                newItem.batch = stockBatchArray?.[j]?.charg;
                newItem.finalQuantity = Number((usedQty * (1 - (moisture / 100))).toFixed(3));
                newStock.push(newItem);

                remainingQty -= usedQty;
                unAvailableBatchIndex = j; //! Store Current Batch Index
              }
            }

            if (remainingQty > 0) {
                let newItem = { ...componentData[i] };
                newItem.quantity = remainingQty;
                newItem.selectedStorage = stockBatchArray?.[unAvailableBatchIndex];
                newItem.batch = stockBatchArray?.[unAvailableBatchIndex]?.charg;
                newItem.finalQuantity = Number((remainingQty * (1 - (moisture / 100))).toFixed(3));
                newStock.push(newItem);
            }
        }

        console.log("Split 1",newStock);
        resolve(newStock);
    });

}