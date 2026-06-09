// split/inventory.js 최종 완결판

// 💡 32칸과 9칸이 서로 독립된 메모리를 가지도록 안전하게 선언
let inventory = Array(32).fill().map(() => null);
let craftSlots = Array(9).fill().map(() => null); 
let resultItem = null;          
let selected = null;

// ==================== 📐 도트 배경화면 정밀 좌표 매핑 ====================
const INV_START_X = 273,   INV_START_Y = 286, CELL_SIZE = 48, GAP = 5; 
const CRAFT_START_X = 308, CRAFT_START_Y = 74,  CRAFT_CELL_SIZE = 48, CRAFT_GAP = 5; 
const RESULT_X = 621,     RESULT_Y = 117,     RESULT_SIZE = 58;                    

const BTN_X = 580,        BTN_Y = 225,       BTN_W = 110,  BTN_H = 35; 
// ============================================================================

let isSaveRestored = false; 

function loadInventory() {
  image(inventoryBgImg, 0, 0, width, height);
  
  if (!isSaveRestored) {
    let savedData = localStorage.getItem("myPixelGame_Save");
    if (savedData !== null) {
      let data = JSON.parse(savedData);
      let ids = data.inventoryIDs || data.inventory; 
      
      if (ids && Array.isArray(ids)) {
        for (let i = 0; i < inventory.length; i++) {
          let itemSrc = ids[i];
          let itemId = (itemSrc && typeof itemSrc === 'object') ? itemSrc.id : itemSrc;
          
          if (itemId) {
            if (itemId === 'cake') inventory[i] = { id: 'cake', img: cakeImg };
            else if (itemId === 'grass') inventory[i] = { id: 'grass', img: grassImg };
            else if (itemId === 'emerald') inventory[i] = { id: 'emerald', img: emeraldImg };
            else if (itemId === 'water') inventory[i] = { id: 'water', img: waterImg };
            else if (itemId === 'potion') inventory[i] = { id: 'potion', img: potionImg };
          } else {
            inventory[i] = null;
          }
        }
        console.log("인벤토리 세이브 복구 완료");
      }
    }
    isSaveRestored = true; 
  }
  
  drawInventory();
  drawCraftSlots();
  drawResult();
  drawCraftButton();
  drawSelectionHighlight();
  drawExitGuide();
}

function drawCraftButton() {
  push();
  textFont(myFont);
  rectMode(CORNER);
  let isHover = (mouseX >= BTN_X && mouseX <= BTN_X + BTN_W && mouseY >= BTN_Y && mouseY <= BTN_Y + BTN_H);
  fill(45, 30, 25);
  noStroke();
  rect(BTN_X, BTN_Y, BTN_W, BTN_H, 4);
  if (isHover) { fill(210, 185, 160); cursor(HAND); } else { fill(130, 95, 75); }
  rect(BTN_X + 2, BTN_Y + 2, BTN_W - 4, BTN_H - 4, 3);
  textAlign(CENTER, CENTER); textSize(13); styleTextBold();
  if (isHover) fill(60, 40, 30); else fill(245, 235, 220); 
  text("기억 조각하기", BTN_X + (BTN_W / 2), BTN_Y + (BTN_H / 2));
  pop();
}

function drawExitGuide() {
  push();
  textFont(myFont);
  let targetX = width / 2; let targetY = 25; 
  rectMode(CENTER); textAlign(CENTER, CENTER); textSize(16); styleTextBold();
  fill(0, 0, 0, 160); noStroke(); rect(targetX, targetY, 220, 32, 20);
  fill(0); text("P 를 눌러서 나가기", targetX + 1, targetY + 1); 
  fill(255, 215, 0); text("P 를 눌러서 나가기", targetX, targetY);
  pop();
}

function styleTextBold() { if (typeof textStyle === "function") textStyle(BOLD); }

function drawItem(item, targetX, targetY, targetSize) {
  if (!item || !item.img) return;
  let pad = 4; 
  let displayX = targetX + pad; let displayY = targetY + pad;
  let displaySize = targetSize - (pad * 2);
  image(item.img, displayX, displayY, displaySize, displaySize);
}

function drawInventory() {
  for (let i = 0; i < 32; i++) {
    let col = i % 8; let row = Math.floor(i / 8);
    let x = INV_START_X + col * (CELL_SIZE + GAP); let y = INV_START_Y + row * (CELL_SIZE + GAP);
    if (inventory[i]) drawItem(inventory[i], x, y, CELL_SIZE);
  }
}

function drawCraftSlots() {
  for (let i = 0; i < 9; i++) {
    let col = i % 3; let row = Math.floor(i / 3);
    let x = CRAFT_START_X + col * (CRAFT_CELL_SIZE + CRAFT_GAP); let y = CRAFT_START_Y + row * (CRAFT_CELL_SIZE + CRAFT_GAP);
    if (craftSlots[i]) drawItem(craftSlots[i], x, y, CRAFT_CELL_SIZE);
  }
}

function drawResult() { if (resultItem) drawItem(resultItem, RESULT_X, RESULT_Y, RESULT_SIZE); }

function drawSelectionHighlight() {
  if (!selected) return;
  noFill(); stroke(243, 156, 18); strokeWeight(3);
  if (selected.type === 'inv') {
    let col = selected.idx % 8; let row = Math.floor(selected.idx / 8);
    rect(INV_START_X + col * (CELL_SIZE + GAP), INV_START_Y + row * (CELL_SIZE + GAP), CELL_SIZE, CELL_SIZE, 4);
  } else if (selected.type === 'craft') {
    let col = selected.idx % 3; let row = Math.floor(selected.idx / 3);
    rect(CRAFT_START_X + col * (CRAFT_CELL_SIZE + CRAFT_GAP), CRAFT_START_Y + row * (CRAFT_CELL_SIZE + CRAFT_GAP), CRAFT_CELL_SIZE, CRAFT_CELL_SIZE, 4);
  }
}

function inventoryMousePressed() {
  for (let i = 0; i < 32; i++) {
    let col = i % 8; let row = Math.floor(i / 8);
    let x = INV_START_X + col * (CELL_SIZE + GAP); let y = INV_START_Y + row * (CELL_SIZE + GAP);
    if (mouseX >= x && mouseX <= x + CELL_SIZE && mouseY >= y && mouseY <= y + CELL_SIZE) {
      // 💡 [가상 검사 방어] 마우스가 올라가서 검사만 하는 중이라면 진짜로 옮기지 않고 true만 리턴!
      if (isVirtualCheck) return true; 
      
      handleSlotClick('inv', i);
      return true;
    }
  }
  for (let i = 0; i < 9; i++) {
    let col = i % 3; let row = Math.floor(i / 3);
    let x = CRAFT_START_X + col * (CRAFT_CELL_SIZE + CRAFT_GAP); let y = CRAFT_START_Y + row * (CRAFT_CELL_SIZE + CRAFT_GAP);
    if (mouseX >= x && mouseX <= x + CRAFT_CELL_SIZE && mouseY >= y && mouseY <= y + CRAFT_CELL_SIZE) {
      // 💡 [가상 검사 방어] 마우스가 올라가서 검사만 하는 중이라면 진짜로 옮기지 않고 true만 리턴!
      if (isVirtualCheck) return true; 
      
      handleSlotClick('craft', i);
      return true;
    }
  }
  if (mouseX >= BTN_X && mouseX <= BTN_X + BTN_W && mouseY >= BTN_Y && mouseY <= BTN_Y + BTN_H) {
    if (isVirtualCheck) return true; 
    tryCraft(); return true;
  }
  if (mouseX >= RESULT_X && mouseX <= RESULT_X + RESULT_SIZE && mouseY >= RESULT_Y && mouseY <= RESULT_Y + RESULT_SIZE) {
    if (isVirtualCheck) return true; 
    if (resultItem) claimResult(); return true; 
  }
  return false; 
}

// 💥 [버그 박멸 개조 완료] 이동 대상과 목적지의 덮어씌우기 순서를 인간의 논리에 맞게 재배치했습니다!
// split/inventory.js 내부 handleSlotClick() 함수 스마트 전면 개조본

function handleSlotClick(type, idx) {
  // 💡 [2중 철벽 방어] 혹시나 가상 검사 중에 이 함수가 호출되더라도 강제로 튕겨내어 오작동을 원천 차단합니다.
  if (isVirtualCheck) return;

  // ==================== 🎒 1. 가방(inv)에서 아이템을 원클릭했을 때 ====================
  if (type === 'inv') {
    let itemToMove = inventory[idx];
    if (!itemToMove) return; 

    let emptyCraftIdx = craftSlots.findIndex(slot => slot === null);
    if (emptyCraftIdx !== -1) {
      inventory[idx] = null;
      craftSlots[emptyCraftIdx] = itemToMove;
      console.log(`🌿 [원클릭] 가방 ${idx} ➔ 조합창 ${emptyCraftIdx} 이동`);
    } else {
      alert("📐 조합대 격자(9칸)가 이미 가득 찼습니다!");
    }
  } 
  // ==================== 📐 2. 조합창(craft)에서 아이템을 원클릭했을 때 ====================
  else if (type === 'craft') {
    let itemToMove = craftSlots[idx];
    if (!itemToMove) return; 

    let emptyInvIdx = inventory.findIndex(slot => slot === null);
    if (emptyInvIdx !== -1) {
      craftSlots[idx] = null;
      inventory[emptyInvIdx] = itemToMove;
      console.log(`🎒 [원클릭] 조합창 ${idx} ➔ 가방 ${emptyInvIdx} 회수`);
    } else {
      alert("🎒 보관함(인벤토리)에 빈 공간이 없습니다!");
    }
  }
  selected = null; 
}

function tryCraft() {
  if (resultItem) { alert("이미 결과창에 완성된 아이템이 보관되어 있는 것 같다."); return; }
  let itemsInCraft = craftSlots.filter(slot => slot !== null).map(slot => slot.id);
  let hasWater = itemsInCraft.includes('water');
  let hasGrass = itemsInCraft.includes('grass');
  if (hasWater && hasGrass) {
    for (let i = 0; i < 9; i++) craftSlots[i] = null; 
    resultItem = { id: 'potion', img: potionImg, name: '회복 물약' }; 
    console.log("연금술 성공! 회복 물약이 탄생했습니다.");
  } else {
    alert("각 조각이 조합 격자(3x3) 안에 들어가 있어야 한다.");
  }
}

function claimResult() {
  let emptyIdx = inventory.findIndex(slot => slot === null);
  if (emptyIdx !== -1) {
    inventory[emptyIdx] = resultItem;
    resultItem = null; 
  } else {
    alert("인벤토리 공간이 부족한 것 같다. 칸을 비워보자.");
  }
}