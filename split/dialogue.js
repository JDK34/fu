// split/dialogue.js

// --- 💬 대사 시스템 전역 변수 선언 ---
let dialogueList = [];        // 표시할 대사들을 담아둘 배열
let currentDialogueIdx = 0;   // 현재 몇 번째 대사를 보여주고 있는지
let displayedText = "";       // 현재 화면에 실제로 주르륵 그려지고 있는 글자들
let fullTextOfCurrent = "";   // 현재 대사의 전체 문장
let textRevealCounter = 0;    // 글자가 나오는 속도를 조절할 카운터
let isDialogueActive = false; // 현재 대사창이 켜져있는지 확인하는 스위치

// 💡 대사창을 새로 켜고 싶을 때 부르는 함수
function startDialogue(lines) {
  dialogueList = lines;
  currentDialogueIdx = 0;
  isDialogueActive = true;
  setupNextLine();
}

// 다음 문장 장전하기
function setupNextLine() {
  if (currentDialogueIdx < dialogueList.length) {
    fullTextOfCurrent = dialogueList[currentDialogueIdx];
    displayedText = "";
    textRevealCounter = 0;
  } else {
    // 모든 대사가 끝났다면 대사창 닫기!
    isDialogueActive = false;
    console.log("💬 모든 대사가 종료되었습니다.");
  }
}

// 🎨 draw() 함수 안에서 실시간으로 대사창을 그려주는 함수
// split/dialogue.js - drawDialogueWindow() 함수 전면 업그레이드 수리본

// split/dialogue.js - drawDialogueWindow() 에러 수정 완결본

// split/dialogue.js 내부 drawDialogueWindow() 함수 최종 교체본

// split/dialogue.js - 대사창 옆 [S: 스킵] 팝업 가이드 추가 버전

function drawDialogueWindow() {
  if (!isDialogueActive) return; // 대사창이 안 켜졌으면 아무것도 안 함

  push();
  
  // ==================== 👻 A. 주인공 옆에 '빛' 유령 고정 등장 연출 ====================
  if (currentDialogueIdx >= 2 && currentDialogueIdx <= 14) {
    let lightX = chrX + (displayWidth / 2) - 120; // 주인공 위치 기준으로 화면 오른쪽 끝에서 100픽셀 왼쪽에 고정
    let lightY = height / 2 - 30; 
    
    if (lightImg && lightImg.width > 0) {
      push(); 
      imageMode(CENTER);
      image(lightImg, lightX, lightY, 70, 70);
      pop();
    }
  }

  // ==================== 📐 B. 대사 상자 UI 렌더링 ====================
  let boxX = 40;
  let boxY = height - (height / 4) - 20; 
  let boxW = width - 80;                 
  let boxH = (height / 4);               

  rectMode(CORNER);
  fill(0, 0, 0, 190);      
  stroke(255, 255, 255, 100); 
  strokeWeight(2);
  rect(boxX, boxY, boxW, boxH, 8); 

  // 글자 주르륵 타이밍 연산
  if (displayedText.length < fullTextOfCurrent.length) {
    textRevealCounter++;
    if (textRevealCounter % 2 === 0) { 
      displayedText = fullTextOfCurrent.substring(0, displayedText.length + 1);
    }
  }

  // ✍️ 대사 텍스트 출력
  noStroke();
  fill(255); 
  textSize(18);
  textAlign(LEFT, TOP);
  
  let padding = 25;
  text(displayedText, boxX + padding, boxY + padding, boxW - (padding * 2), boxH - (padding * 2));

  // ==================== ⏩ C. [신규] 대사창 우측 상단 "옆" 미니 스킵 팝업창 ====================
  // 대사창 바로 위쪽 오른쪽에 붙은 작은 안내 라벨 박스입니다.
  let labelW = 75;
  let labelH = 196;
  let labelX = boxX + boxW - labelW; // 대사창 오른쪽 끝에 딱 맞춤
  let labelY = boxY - labelH - 5;    // 대사창 선에서 살짝 5픽셀 위로 띄움

  

  // 텍스트 정렬
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(12);
  styleTextBold();
  textFont(myFont);
  // S는 노란색 강조, 나머지는 흰색으로 감성 조합
  
  fill(245, 240, 235);
  text("'S'키를 눌러 스토리 스킵", labelX -10 , labelY + (labelH / 2)+120);

  // ==================== 🔻 D. 우측 하단 클릭 안내 가이드 ====================
  if (displayedText.length === fullTextOfCurrent.length) {
    textSize(12);
    fill(255, 215, 0); 
    textAlign(RIGHT, BOTTOM);
    text("▶ 클릭하여 다음으로", boxX + boxW - 20, boxY + boxH - 15);
  }
  pop();
}
// 🖱️ 대사창이 켜졌을 때의 전용 마우스 클릭 처리
// split/dialogue.js 맨 밑바닥 dialogueMousePressed() 함수 교체

// split/dialogue.js 맨 밑바닥의 dialogueMousePressed 함수만 이 버전으로 교체!

function dialogueMousePressed() {
  // 💡 [핵심 수리] 대사창이 꺼져있을 때는 절대 마우스 이벤트를 훔쳐가지 못하도록
  // 즉시 false를 반환하여 타이틀/룸/상점 등의 클릭 기능으로 이벤트를 토스합니다!
  if (isDialogueActive === false || !isDialogueActive) {
    return false; 
  }

  // 대사창이 진짜 켜져 있을 때만 아래 스킵 및 넘기기 연산 작동
  if (displayedText.length < fullTextOfCurrent.length) {
    displayedText = fullTextOfCurrent; // 글자 즉시 전체 출력 (스킵)
  } else {
    currentDialogueIdx++; // 다음 대사 문장 장전
    setupNextLine();
  }
  
  return true; // 대사창 클릭 처리 완료 스위치
}

