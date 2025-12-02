const response = await fetch(watchModeURL);

  if(response.status != 200){
    errorP.innerText = "ストリーミングサービスの取得が失敗しました。" + response.Error;
    return;
  }

  const jsonArray = await response.json();

  //データがバラバラなので整理しないといけません...
  let parsedResults = [];
  let included = false;
  let includesRegion = false;
  let includesType = false;

  //本当にすみません。データがまとめてくれないのでzまでループすることになりました。
  //APIが悪いです。理解するために if(!included) の全体的プッシュを見るとなんとなく...
  //巨大ループの結果が気になれば、このファンクションの最後の console.log() をコメントアウトしてください。
  jsonArray.forEach(result => {
    included = false;
    for (let i = 0; i < parsedResults.length; i++) {
        if(parsedResults[i].sourceID == result.source_id){
            included = true;
            includesRegion = false;

            for (let j = 0; j < parsedResults[i].regionData.length; j++) {
                let parsedRegion = parsedResults[i].regionData[j];
                
                if(parsedRegion.region == result.region){
                    includesRegion = true;
                    includesType = false;

                    for (let k = 0; k < parsedResults[i].regionData[j].types.length; k++) {
                        let parsedType = parsedResults[i].regionData[j].types[k];
                        
                        if(parsedType.type == result.type){
                            includesType = true;

                            for (let z = 0; z < parsedResults[i].regionData[j].types[k].pricePerFormat.length; z++) {
                                const parsedPricePerFormat = parsedResults[i].regionData[j].types[k].pricePerFormat[z];
                                
                                if(parsedPricePerFormat.format != result.format || 
                                    parsedPricePerFormat.price != result.price){
                                        parsedResults[i].regionData[j].types[k].pricePerFormat.push({
                                            format: result.format,
                                            price: result.price   
                                        });
                                        break;
                                    }
                            }
                        }
                    }
                    if(!includesType){
                        parsedResults[i].regionData[j].types.push({
                            type: result.type,
                            pricePerFormat:[{
                                format: result.format,
                                price: result.price
                            }]
                        });
                        break;
                    }
                }
            }
            if(!includesRegion){
                parsedResults[i].regionData.push({
                    region: result.region,
                    types: [{
                        type: result.type,      
                        pricePerFormat:[{
                            format: result.format,
                            price: result.price    
                        }]
                    }]
                });
                break;
            }
        }
    }
    if(!included){
        parsedResults.push({
            sourceID: result.source_id,
            name: result.name,
            webUrl: result.web_url,
            regionData: [{
                region: result.region,
                types: [{
                    type: result.type,      //サブスクリプションか購入・レンタルなど
                    pricePerFormat:[{
                        format: result.format,
                        price: result.price    //サブスクリプションだったらnull,それ以外の値段
                    }]
                }]
            }]
        })
    }
  })