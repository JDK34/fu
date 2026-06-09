// split/shop.js

// split/shop.js 상단 데이터 추가 및 좌표 보정 버전

// --- 💰 재화 및 상점 데이터 선언 ---
let crystalCount = 100; // '감정의 응어리' 개수
let shopItems = [];   
let isShopInitialized = false;
let selectedShopIdx = null; 

// ==================== 📐 [좌표 수정] 3개 진열을 위한 간격 최적화 ====================
// 아이템이 3개로 늘어났기 때문에 시작 위치(X)를 살짝 당기고, 간격(GAP)을 조절해 
// 나무 슬롯 칸 안에 자석처럼 완벽하게 들어가도록 맞췄습니다.
const SHOP_START_X = 549, SHOP_START_Y = 297, SHOP_CELL_W = 62, SHOP_CELL_H = 75, SHOP_GAP = 13;

// 우측 하단 [Buy] 버튼 지형의 정확한 마우스 클릭 범위
const SHOP_BUY_X = 710,   SHOP_BUY_Y = 896,   SHOP_BUY_W = 98,  SHOP_BUY_H = 32; 
// ============================================================================

// split/shop.js 내부 수정

function initShopSystem() {
  textFont(myFont);
  shopItems = [
    { 
      id: 'cake', // 💡 소문자 'cake' 고정
      name: '조각 케이크', 
      price: 100, 
      img: cakeImg, // 🚨 혹시 여기에 potionImg가 오타로 적혀있었는지 꼭 확인하세요!
      desc: "🍰 달콤한 기억이 담긴 케이크.\n먹으면 기분이 좋아질 것 같다.\n(사용 시 다음 전투에서 공격력이 +50 증가합니다.)" 
    },
    { 
      id: 'emerald', 
      name: '에메랄드', 
      price: 70, 
      img: emeraldImg, 
      desc: "💎 영롱하게 빛나는 보석.\n강력한 마력이 깃들어 있다." 
    },
    { 
      id: 'grass', 
      name: '풀 조각', 
      price: 30, 
      img: grassImg, 
      desc: "🌿 싱그러운 생명력이 느껴지는 풀 잎사귀.\n연금술 조합대의 좋은 재료가 된다." 
    }
  ];
  isShopInitialized = true;
}
function loadShop() {
  // 1. 🖼️ 배경을 가장 먼저 그립니다.
  if (shopBgImg && shopBgImg.width > 0) {
    image(shopBgImg, 0, 0, width, height);
  } else {
    background(35, 25, 40); 
  }

  // 데이터 최초 1회 초기화
  if (!isShopInitialized) {
    initShopSystem();
  }

  // 2. 📦 상품 아이콘 및 가격 그리기 (배경 위에 안착)
  drawShopItems();

  // 3. 🎯 선택된 아이템 하이라이트 테두리
  drawShopHighlight();

  // 4. 💰 우측 상단 내 재화 수량 표시
  drawCurrencyUI();

  // 5. 💡 [최종 레이어] 마우스 호버 설명창은 가장 마지막에 그려서 절대 안 묻히게 처리!
  drawShopTooltips();
}

// 💰 재화 표시 (글씨 테두리를 진하게 주어 시인성 극대화)
function drawCurrencyUI() {
  textFont(myFont);
  push();
  textAlign(RIGHT, CENTER);
  textSize(16);
  styleTextBold(); 
  
  let textX = 880;
  let textY = 80;

  // 검은색 든든한 외곽선 테두리 효과
  stroke(0);
  strokeWeight(3);
  fill(0);
  text(`소지 중인 감정의 응어리: ${crystalCount}개`, textX + 1, textY + 1);
  
  noStroke();
  fill(230, 190, 255); // 밝은 연보라색으로 글씨 톤 업
  text(`소지 중인 감정의 응어리: ${crystalCount}개`, textX, textY);
  pop();
}

// 🛒 상품 렌더링 및 가격 출력
function drawShopItems() {
  for (let i = 0; i < shopItems.length; i++) {
    let item = shopItems[i];
    let x = SHOP_START_X + i * (SHOP_CELL_W + SHOP_GAP);
    let y = SHOP_START_Y;

    // 🍰 아이템 이미지가 로드되었다면 나무 틀 정중앙에 배치
    if (item.img && item.img.width > 0) {
      image(item.img, x + 5, y + 8, 50, 50);
    } else {
      // 이미지 로드가 아직 안 됐을 때 임시로 사각형이라도 띄우기
      push();
      fill(200, 150, 250, 150);
      rect(x + 5, y + 8, 50, 50, 5);
      pop();
    }

    // 💸 가격 표시 (나무 슬롯 아래쪽 텍스트)
    push();
    textFont(myFont);
    textAlign(CENTER, TOP);
    textSize(13);
    styleTextBold();
    
    // 글씨가 나무 배경에 묻히지 않도록 검은 테두리 강제 부여
    stroke(25, 15, 10);
    strokeWeight(3);
    fill(255, 235, 120); // 노란색 골드 텍스트
    text(`🔮 ${item.price}`, x + (SHOP_CELL_W / 2), y + SHOP_CELL_H +8);
    pop();
  }
}

function drawShopHighlight() {
  if (selectedShopIdx === null) return;
  push();
  noFill();
  stroke(243, 156, 18); // 인벤토리와 일치하는 이쁜 주황색 테두리
  strokeWeight(3);
  let x = SHOP_START_X + selectedShopIdx * (SHOP_CELL_W + SHOP_GAP);
  rect(x, SHOP_START_Y, SHOP_CELL_W, SHOP_CELL_H, 4);
  pop();
}

function drawShopTooltips() {
  let hoveredIdx = -1;

  for (let i = 0; i < shopItems.length; i++) {
    let x = SHOP_START_X + i * (SHOP_CELL_W + SHOP_GAP);
    if (mouseX >= x && mouseX <= x + SHOP_CELL_W && mouseY >= SHOP_START_Y && mouseY <= SHOP_START_Y + SHOP_CELL_H) {
      hoveredIdx = i;
      break;
    }
  }

  if (hoveredIdx !== -1) {
    let item = shopItems[hoveredIdx];
    cursor(HAND); 

    push();
    // 툴팁 위치를 아이템 '앞(왼쪽)'으로 배치하기 위해 X축 계산 수정
    let tipW = 200;
    let tipH = 90;
    let tipX = SHOP_START_X - tipW - 20; 
    let tipY = SHOP_START_Y;

    // 설명 박스 UI 렌더링
    fill(20, 15, 25, 240); // 아주 어두운 보라색 반투명
    stroke(150, 120, 160);
    strokeWeight(2);
    rect(tipX, tipY, tipW, tipH, 6);

    // 아이템 이름
    noStroke();
    textAlign(LEFT, TOP);
    textFont(myFont);
    textSize(14);
    fill(245, 190, 255);
    styleTextBold();
    text(item.name, tipX + 12, tipY + 12);

    // 상세 설명
    textSize(11);
    fill(230, 225, 235);
    text(item.desc, tipX + 12, tipY + 34);
    pop();
  }
}
function shopMousePressed() {
  // 1. 상품 슬롯 클릭 선택 구역
  for (let i = 0; i < shopItems.length; i++) {
    let x = SHOP_START_X + i * (SHOP_CELL_W + SHOP_GAP);
    if (mouseX >= x && mouseX <= x + SHOP_CELL_W && mouseY >= SHOP_START_Y && mouseY <= SHOP_START_Y + SHOP_CELL_H) {
      selectedShopIdx = i;
      console.log(`${shopItems[i].name} 선택됨`);
      return true;
    }
  }

  // 2. 🛒 하단 [Buy] 버튼 클릭 영역
  if (mouseX >= 700 && mouseX <= 820 && mouseY >= 450 && mouseY <= 495) {
    if (isVirtualCheck) return true; 

    if (selectedShopIdx === null) {
      alert("구매할 아이템을 먼저 선택하자.");
      return true;
    }
    
    let itemToBuy = shopItems[selectedShopIdx];

    if (crystalCount >= itemToBuy.price) {
      let emptySlotIdx = inventory.findIndex(slot => slot === null);
      
      if (emptySlotIdx !== -1) {
        crystalCount -= itemToBuy.price;
        
        // 🚨 [초강력 수정] 안전성을 위해 상점 상수의 주소를 복사하지 않고,
        // 오직 ID를 기반으로 인벤토리에 새 아이템 객체를 완벽하게 독립시켜서 생성합니다!
        if (itemToBuy.id === 'cake') {
          inventory[emptySlotIdx] = { id: 'cake', img: cakeImg };
        } else if (itemToBuy.id === 'emerald') {
          inventory[emptySlotIdx] = { id: 'emerald', img: emeraldImg };
        } else if (itemToBuy.id === 'grass') {
          inventory[emptySlotIdx] = { id: 'grass', img: grassImg };
        } else {
          inventory[emptySlotIdx] = { id: itemToBuy.id, img: itemToBuy.img };
        }
        
        alert(` ${itemToBuy.name}을(를) 구매했다. 룸의 인벤토리에서 확인해보자.`);
        console.log("🛒 상점 구매 후 가방 데이터 즉시 확인:", inventory[emptySlotIdx]);
      } else {
        alert("인벤토리가 가득 찬 것 같다. 칸을 비워보자.");
      }
    } else {
      alert(`감정의 응어리가 부족한 듯 하다. \n(현재: ${crystalCount}개 / 필요: ${itemToBuy.price}개)`);
    }
    return true;
  }

  // 3. ❌ 우측 상단 [X] 버튼 클릭시 상점 닫기
  if (mouseX >= 935 && mouseX <= 965 && mouseY >= 15 && mouseY <= 45) {
    if (isVirtualCheck) return true; 
    gameState = "FIELD"; // 영상 보니 동굴 맵(FIELD)으로 잘 가고 있네요!
    selectedShopIdx = null;
    return true;
  }

  return false;
}