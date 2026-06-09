let chrX = -70; 
let chrY = -100; 
const chrSpeed = 5.5; 

// split/start_room.js 맨 위 변수 선언 구역

// 🎒 미니 퀵슬롯이 그려질 화면 하단 시작 좌표 (960x540 기준 중앙 하단부)
const QUICK_X = 278; 
const QUICK_Y = 475; 
const QUICK_CELL = 48; // inventory.js와 일치하는 칸 크기
const QUICK_GAP = 5;

const displayWidth = 1300; 
const displayHeight = 600; 

let isMoving = false;
let chrFrame = 0;
let direction = "south"; 
// split/start_room.js 의 loadRoom 함수 수정
// split/start_room.js 의 loadRoom() 함수 수정

function loadRoom() {
  image(roomBgImg, 0, 0, width, height);
  moveRoomCharacter(); 
  drawCharacterSeparated(); 

  // 🎒 [추가] 방 안 화면 하단에 퀵슬롯 8칸과 [+] 버튼을 실시간으로 그려줍니다.
  drawMiniInventory();

  drawDebugCoords(); 
}

// 🎨 미니 인벤토리(첫 줄 8칸) 및 [+] 버튼 드로우 함수
function drawMiniInventory() {
  push();
  
  // 1. 퀵슬롯 전체 배경 박스 (반투명 어두운 갈색으로 가두리)
  fill(35, 25, 20, 200);
  stroke(60, 45, 35);
  strokeWeight(2);
  // 8칸 너비 + 여백만큼 슬림하게 베이스를 깝니다.
  rect(QUICK_X - 8, QUICK_Y - 6, (QUICK_CELL + QUICK_GAP) * 8 + 10, QUICK_CELL + 12, 6);

  // 2. 인벤토리 배열의 '첫 번째 줄(0번~7번 슬롯)'만 순회하며 그리기
  for (let i = 0; i < 8; i++) {
    let x = QUICK_X + i * (QUICK_CELL + QUICK_GAP);
    let y = QUICK_Y;

    // 빈 슬롯 사각형 도트 스타일로 표현
    fill(55, 40, 30);
    stroke(90, 75, 65);
    strokeWeight(1);
    rect(x, y, QUICK_CELL, QUICK_CELL, 4);

    // 🍰 만약 가방 첫 줄에 아이템이 들어있다면 그림 출력!
    if (inventory[i]) {
      drawItem(inventory[i], x, y, QUICK_CELL); // inventory.js의 drawItem 함수 재활용
    }
  }

  // 3. ➕ [더보기 +] 확장 버튼 그리기 (오른쪽 끝에 배치)
  let btnX = QUICK_X + 8 * (QUICK_CELL + QUICK_GAP) + 5;
  let btnY = QUICK_Y;
  let btnW = 35;
  
  let isHover = (mouseX >= btnX && mouseX <= btnX + btnW && mouseY >= btnY && mouseY <= btnY + QUICK_CELL);
  
  fill(isHover ? (210, 185, 160) : (130, 95, 75)); // 마우스 올리면 밝아짐
  stroke(45, 30, 25);
  strokeWeight(2);
  rect(btnX, btnY, btnW, QUICK_CELL, 4);

  // [+] 텍스트
  textAlign(CENTER, CENTER);
  textSize(16);
  noStroke();
  fill(isHover ? (60, 40, 30) : (245, 235, 220));
  text("+", btnX + (btnW / 2), btnY + (QUICK_CELL / 2));
  
  pop();
}
// 💡 파일 맨 밑에 이 함수를 그대로 붙여넣기 하세요!
function drawDebugCoords() {
  push();
  // 폰트는 아까 적용한 도스고딕이 자동으로 먹힙니다.
  textSize(16);
  textAlign(LEFT, TOP);
  
  
 
  pop();
}
function moveRoomCharacter() {
isMoving = false;

let nextX = chrX;
let nextY = chrY;

if (keyIsDown(87) || keyIsDown(UP_ARROW)) { // W (위)
    nextY -= chrSpeed;
    direction = "north";
    isMoving = true;
 } 
 else if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) { // S (아래)
    nextY += chrSpeed;
    direction = "south";
    isMoving = true;
 }

 if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) { // A (왼쪽)
    nextX -= chrSpeed;
    direction = "west";
    isMoving = true;
 } 
 else if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) { // D (오른쪽)
    nextX += chrSpeed;
    direction = "east";
    isMoving = true;
}

if (nextY < -230) {
    nextY = -230; // 벽 윗면 막기
}

if (nextY < -130) {
    //침대 좌측면 막기
    if (chrX <= -220 && nextX > -220) {
      nextX = -220;
    }
    // 침대 밑면 막기
    if (nextX > -220 && nextX < 50) {
      if (nextY < -140) nextY = -140;
    }
    // 책상 우측면 막기
if (chrX >= 50 && nextX < 50) {
      nextX = 50;
    }

    if (nextY < -100) {
    if (chrX >= -320 && nextX < -320) nextX = -320; // 책상 우측면 막기
    if (nextX < -320) {
      if (nextY < -160) nextY = -160; // 책상 밑면 막기
    }
  }
  

  // 주방 가구들의 아래쪽 수평면도 뚫지 못하게 하기
  if (nextX > 90 && nextY < 100) {

    if (nextY > 100) {
      nextY = 100; 
    }
  }

  }
 // 벽 아랫면 막기
 if (nextY > 140) {
 nextY = 140; 
 }

 // 좌우 화면 밖으로 나가지 않도록 고정
 nextX = constrain(nextX, -500, 220);

chrX = nextX;
chrY = nextY;
}


function drawCharacterSeparated() {
 let currentSheetList;
 
 if (direction === "north") currentSheetList = [cN1, cN2, cN3];      
 else if (direction === "south") currentSheetList = [cS1, cS2, cS3]; 
 else if (direction === "east") currentSheetList = [cE1, cE2, cE3];  
 else if (direction === "west") currentSheetList = [cW1, cW2, cW3];  

 let finalImg;

  if (isMoving) {
    let animStep = floor(frameCount / 6) % 4;
    if (animStep === 0) finalImg = currentSheetList[0];      
    else if (animStep === 1) finalImg = currentSheetList[1]; 
    else if (animStep === 2) finalImg = currentSheetList[2]; 
    else if (animStep === 3) finalImg = currentSheetList[1]; 
  } 
  else {
    finalImg = currentSheetList[1]; // 멈추면 기본 포즈
  }

  image(finalImg, chrX, chrY, displayWidth, displayHeight);
}
//830 930 0 520

function mousePressedInRoom() {
  // 🎯 [철벽 방어] 대형 인벤토리 창("INVENTORY") 상태일 때는 이 함수가 바로 비켜주어야 버그가 안 납니다!
  if (gameState !== "ROOM" && !isVirtualCheck) return false;

  // ==================== ➕ A. [확장 버튼] 클릭시 전체 인벤토리 열기 ====================
  let btnX = QUICK_X + 8 * (QUICK_CELL + QUICK_GAP) + 5;
  let btnW = 35;
  if (mouseX >= btnX && mouseX <= btnX + btnW && mouseY >= QUICK_Y && mouseY <= QUICK_Y + QUICK_CELL) {
    if (isVirtualCheck) return true; 
    
    gameState = "INVENTORY"; 
    console.log("전체 보관함 확장 성공!");
    return true;
  }

  // ==================== 🍰 B. [퀵슬롯 8칸] 클릭시 아이템 즉시 사용 ====================
  for (let i = 0; i < 8; i++) {
    let x = QUICK_X + i * (QUICK_CELL + QUICK_GAP);
    
    if (mouseX >= x && mouseX <= x + QUICK_CELL && mouseY >= QUICK_Y && mouseY <= QUICK_Y + QUICK_CELL) {
      if (isVirtualCheck) return true; 
      
      // 대형 인벤토리 창이 열려있을 때는 방 안의 퀵슬롯 기능이 절대 간섭하지 못하게 즉시 비켜줍니다!
      if (gameState === "INVENTORY") return false; 

      let clickedItem = inventory[i];
      if (clickedItem) {
        // 1. 케이크는 방 안에서 누르면 즉시 먹방 발동!
        if (clickedItem.id === 'cake') {
          cakeBuffActive = true; 
          inventory[i] = null;   
          alert("조각 케이크를 맛있게 먹었다. \n달콤함이 차오르며 다음 전투에서의 공격력이 +50 증가했다.");
          return true;
        } 
        // 2. 포션은 방 안에서 누르면 즉시 마시기 발동!
        else if (clickedItem.id === 'potion') {
          alert("회복 물약을 마셨다.");
          inventory[i] = null;
          return true;
        }
        
        // 💡 풀('grass'), 에메랄드, 물 등 재료템들은 뒤로 이벤트를 넘겨주어야 전체 가방 창에서 작동합니다!
        return false; 
      }
      return false; 
    }
  }

  // ==================== 🛏️ 1. 침대 클릭 세이브 기능 구역 ====================
  if (mouseX > 380 && mouseX < 600 && mouseY > 40 && mouseY < 220) {
    if (isVirtualCheck) return true; 
    
    let checkSave = confirm("취침하시겠습니까? (중간 저장)");
    if (checkSave === true) {
      let savedInventoryIDs = [];
      if (Array.isArray(inventory)) {
        for (let i = 0; i < inventory.length; i++) {
          if (inventory[i] && inventory[i].id) {
            savedInventoryIDs.push(inventory[i].id);
          } else {
            savedInventoryIDs.push(null);
          }
        }
      }
      
      let gameData = { 
        gameState: "ROOM", 
        chrX: chrX, 
        chrY: chrY,
        inventoryIDs: savedInventoryIDs
      };
      
      localStorage.setItem("myPixelGame_Save", JSON.stringify(gameData));
      alert("게임 데이터와 인벤토리 보관함이 브라우저 저장소에 기록되었습니다.");
      if (typeof saveMessageTimer !== "undefined") saveMessageTimer = 120; 
    }
    return true; 
  }
  
  // ==================== 🍳 2. 오른쪽 주방 기기 클릭 인벤토리 이동 구역 ====================
  if (mouseX > 720 && mouseX < 930 && mouseY > 0 && mouseY < 520) {
    if (isVirtualCheck) return true; 
    
    gameState = "INVENTORY"; 
    return true; 
  }

  // ==================== 🪜 3. 왼쪽 아래 계단 출구 클릭 필드 이동 구역 ====================
  if (chrY > 50 && mouseY > 400) {
    if (isVirtualCheck) return true; 
    
    fieldChrX = 430; 
    fieldChrY = 300; 
    direction = "south"; 
    gameState = "FIELD"; 
    return true; 
  }

  return false;
} // 💡 꼬여있던 중괄호를 맨 밑에서 깔끔하게 단 한 번만 닫아줍니다!