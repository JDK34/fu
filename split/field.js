// split/field.js - 마우스 클릭 배틀 진입 완벽 보정판

// 필드 크기 확인
const fieldDisplayWidth = 260;   
const fieldDisplayHeight = 150;  

let fieldChrX = 430;       
let fieldChrY = 300;       
const fieldChrSpeed = 3.0; 

// [카메라 설정] 원하는 줌인 배율
const cameraZoom = 2.8; 

function loadField() {
  push();

  // 1. 화면 정중앙 좌표 계산
  let centerX = width / 2;
  let centerY = height / 2;

  // 2. 캐릭터가 항상 화면 중앙에 오도록 카메라 렌더링 시점을 역으로 이동
  let camX = fieldChrX + (fieldDisplayWidth / 2);
  let camY = fieldChrY + (fieldDisplayHeight / 2);

  // 3. 수학적 행렬 변환을 통해 대상 추적하고 줌인.
  translate(centerX, centerY); 
  scale(cameraZoom); 
  translate(-camX, -camY); 

  // 필드 배경 그리기 
  image(fieldBgImg, 0, 0, width, height);

  // 몬스터 그리기 (실제 크기: X 350~750, Y 300~500)
  image(fieldMonster, 350, 300, 400, 200);
  image(fieldHouse, 250, 80, 700, 400);

  // 필드 크기의 캐릭터 렌더링
  drawCharacterAt(fieldChrX, fieldChrY);
  pop();

  // ====== DEBUG ON UI ======
  let debugCamX = fieldChrX + (fieldDisplayWidth / 2);
  let debugCamY = fieldChrY + (fieldDisplayHeight / 2);

  let actualMapX = (mouseX - (width / 2)) / cameraZoom + debugCamX;
  let actualMapY = (mouseY - (height / 2)) / cameraZoom + debugCamY;


  moveFieldCharacter();
}

function moveFieldCharacter() {
  isMoving = false; 

  let nextX = fieldChrX;
  let nextY = fieldChrY;

  if (keyIsDown(87) || keyIsDown(UP_ARROW)) { // W (위)
    nextY -= fieldChrSpeed;
    direction = "north";
    isMoving = true;
  } 
  else if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) { // S (아래)
    nextY += fieldChrSpeed;
    direction = "south";
    isMoving = true;
  }

  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) { // A (왼쪽)
    nextX -= fieldChrSpeed;
    direction = "west";
    isMoving = true;
  } 
  else if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) { // D (오른쪽)
    nextX += fieldChrSpeed;
    direction = "east";
    isMoving = true;
  }

  // ==================== [ 1. Y축 (상하) 검사 영역 ] ====================
  // A. 집에 걸리는지 검사
  if (fieldChrX > 600 && fieldChrX < 707 && nextY > 100 && nextY < 171) {
    nextY = fieldChrY; 
  } else if (fieldChrX > 622 && fieldChrX < 688 && nextY > 48 && nextY < 105) {
    nextY = fieldChrY; 
  }
  
  // B. 몬스터 충돌 검사 (💡 몸으로 부딪혔을 때는 전투를 켜지 않고 단순히 길만 막습니다!)
  if (fieldChrX > 532 && fieldChrX < 604 && nextY > 309 && nextY < 348) {
    nextY = fieldChrY; 
  } 
  
  // 동굴 옆 벽
  if (fieldChrX > 743 && fieldChrX < 834 && nextY > 27 && nextY < 237) {
    nextY = fieldChrY; 
  } 
  
  // 왼쪽하단 강
  if (fieldChrX > -110 && fieldChrX < 117 && nextY > 320 && nextY < 395) {
    nextY = fieldChrY; 
  }

  fieldChrY = nextY; 

  // ==================== [ 2. X축 (좌우) 검사 영역 ] ====================
  // A. 집에 걸리는지 검사
  if (nextX > 600 && nextX < 707 && fieldChrY > 100 && fieldChrY < 171) {
    nextX = fieldChrX; 
  } else if (nextX > 622 && nextX < 688 && fieldChrY > 48 && fieldChrY < 105) {
    nextX = fieldChrX; 
  }
  
  // B. 몬스터 충돌 검사 (💡 좌우로 부딪혀도 단순히 벽처럼 막아세웁니다)
  if (nextX > 532 && nextX < 604 && fieldChrY > 309 && fieldChrY < 348) {
    nextX = fieldChrX; 
  }
  
  // 동굴 옆 벽
  if (nextX > 743 && nextX < 834 && fieldChrY > 27 && fieldChrY < 237) {
    nextX = fieldChrX; 
  }
  
  // 왼쪽하단 강
  if (fieldChrX > -110 && fieldChrX < 120 && nextY > 320 && nextY < 395) {
    nextX = fieldChrX; 
  }

  fieldChrX = nextX;
  
  fieldChrX = constrain(fieldChrX, -100, 830);
  fieldChrY = constrain(fieldChrY, 30, 440);
}

function drawCharacterAt(x, y) {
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
  } else {
    finalImg = currentSheetList[1]; 
  }
  image(finalImg, x, y, fieldDisplayWidth, fieldDisplayHeight);
}

function mousePressedInField() {
  let debugCamX = fieldChrX + (fieldDisplayWidth / 2);
  let debugCamY = fieldChrY + (fieldDisplayHeight / 2);

  let clickMapX = (mouseX - (width / 2)) / cameraZoom + debugCamX;
  let clickMapY = (mouseY - (height / 2)) / cameraZoom + debugCamY;

  // ==================== 🚪 A. 집 안 진입 판정 ====================
  if (clickMapX > 725 && clickMapX < 816 && clickMapY > 150 && clickMapY < 250) {
    if (isVirtualCheck) return true;
    gameState = "ROOM";
    console.log("집 안으로 입장합니다! gameState -> ROOM");
    return true;
  }

  // ==================== ⚔️ B. 몬스터 배틀 진입 판정 (클릭 전용 및 연타 방지 보정) ====================
  // 실제 몬스터 도트가 찍히는 X: 350~750, Y: 300~500 영역 전체를 마우스로 조준합니다.
  if (clickMapX > 350 && clickMapX < 750 && clickMapY > 300 && clickMapY < 500) {
    if (isVirtualCheck) return true; 

    // 💡 [연쇄 하이패스 차단막] 전투에 진입할 때 주인공의 위치를 몬스터와 조금 떨어뜨려 둡니다.
    // 그래야 배틀이 끝나고 복귀할 때 클릭 마우스 찌꺼기와 부딪혀 다시 켜지는 현상을 막습니다.
    fieldChrX = 430;
    fieldChrY = 220;

    if (typeof startBattleMode === "function") {
      startBattleMode(); 
    } else {
      gameState = "BATTLE";
    }
    console.log("⚔️ 마우스 클릭으로 배틀룸에 정식 진입합니다!");
    return true;
  } 

  // ==================== 👻 C. 상점 진입 판정 ====================
  if (clickMapX > 839 && clickMapX < 868 && clickMapY > 47 && clickMapY < 102) {
    if (isVirtualCheck) return true;
    gameState = "SHOP";
    console.log("유령 상점을 엽니다! gameState -> SHOP");
    return true;
  }

  // ==================== 🌊 D. 왼쪽 하단 강 채집 판정 ====================
  if (clickMapX >= 0 && clickMapX < 200 && clickMapY > 420 && clickMapY < 480) {
    if (isVirtualCheck) return true; 

    let emptySlotIdx = inventory.findIndex(slot => slot === null);
    if (emptySlotIdx !== -1) {
      inventory[emptySlotIdx] = { id: 'water', img: waterImg };
      alert("물을 유리병에 담았다. 룸의 인벤토리에서 확인해보자.");
    } else {
      alert("인벤토리 공간이 부족한 것 같다. 칸을 비워보자.");
    }
    return true;
  }

  return false; 
}