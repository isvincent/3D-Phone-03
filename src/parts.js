export const parts = [
  {
    id: '01', name: 'OLED 顯示模組', en: 'OLED Display', icon: 'screen',
    description: '由蓋板玻璃、觸控感測層與 OLED 面板組成。OLED 像素能自行發光，可各自調整亮度。',
    specs: [['面板', 'OLED'], ['對角尺寸', '6.5 吋'], ['更新率', '120 Hz']],
    signal: '畫面亮度', idle: '0 nit', base: 470, span: 110, unit: 'nit', decimals: 0,
  },
  {
    id: '02', name: '鋁合金中框', en: 'Aluminum Midframe', icon: 'frame',
    description: '固定螢幕、電池和電路板，並把按鍵、連接埠、螺絲和天線隔離帶定位在機身周圍。',
    specs: [['材質', '鋁合金'], ['固定方式', '螺絲與黏合'], ['動件', '側邊按鍵']],
    signal: '按鍵行程', idle: '0.00 mm', base: .15, span: .13, unit: 'mm', decimals: 2,
  },
  {
    id: '03', name: '主機板', en: 'Logic Board', icon: 'chip',
    description: '系統晶片、記憶體與電源管理電路集中在多層電路板，透過排線與其他模組傳輸訊號。',
    specs: [['基板', '多層 PCB'], ['主要元件', 'SoC／記憶體'], ['連接方式', '軟排線']],
    signal: '處理器時脈', idle: '0.00 GHz', base: 2.37, span: .55, unit: 'GHz', decimals: 2,
  },
  {
    id: '04', name: '相機模組', en: 'Camera Array', icon: 'camera',
    description: '光線經過鏡片組，在影像感測器成像。自動對焦致動器沿光軸移動鏡片組，使畫面清晰。',
    specs: [['配置', '三鏡頭'], ['感測器', 'CMOS'], ['致動器', '音圈馬達']],
    signal: '對焦位移', idle: '0.00 mm', base: .22, span: .18, unit: 'mm', decimals: 2,
  },
  {
    id: '05', name: '鋰離子電池', en: 'Li-ion Battery', icon: 'battery',
    description: '以薄型軟包電芯儲存電能。保護電路監控電壓與溫度，透過連接排線供電給主機板。',
    specs: [['典型容量', '4,500 mAh'], ['標稱電壓', '3.85 V'], ['典型能量', '17.3 Wh']],
    signal: '輸出功率', idle: '0.0 W', base: 3.2, span: 1.1, unit: 'W', decimals: 1,
  },
  {
    id: '06', name: '揚聲器與充電埠', en: 'Speaker & USB-C', icon: 'speaker',
    description: '揚聲器的音圈推動振膜發聲。旁邊的 USB-C 接頭則透過副板連接充電與資料線路。',
    specs: [['換能方式', '動圈式'], ['連接埠', 'USB-C'], ['安裝位置', '機身底部']],
    signal: '模擬音訊頻率', idle: '0 Hz', base: 262, span: 0, unit: 'Hz', decimals: 0,
  },
  {
    id: '07', name: '背蓋與充電線圈', en: 'Rear Cover & Coil', icon: 'coil',
    description: '背蓋保護內部零件。背蓋內側的線圈接收交變磁場，經整流與電源管理電路為電池充電。',
    specs: [['背蓋', '玻璃'], ['線圈', '銅'], ['充電方式', '電磁感應']],
    signal: '接收功率', idle: '0.0 W', base: 6.3, span: 2.2, unit: 'W', decimals: 1,
  },
];

export const guideStops = [
  { copy: '我是小林。工作台上是 S-01 示意手機。拖曳可以繞著模型觀察。想看機身怎麼組合，就拉動下方的拆解滑桿。' },
  { part: 2, copy: '先看主機板。它透過排線連接各個模組。按一下「模擬運作」，板上的指示燈會顯示訊號活動。' },
  { part: 3, copy: '接著看相機。光線依序穿過鏡片抵達感測器。啟動模擬後，可以看見鏡片組沿著光軸移動。' },
  { part: 5, copy: '最後看機身底部。振膜來回推動空氣，產生聲音。開啟頁首音效並啟動模擬，就能聽見示範音。' },
];
