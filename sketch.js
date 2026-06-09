//스토리 및 캐릭터 디자인,주요 함수 구상은 직접 하였고 세부적인 함수 구현 및 배경 제작, 파일 연결은 일정 부분 AI의 도움을 받았습니다.

let gameState = "TITLE"; 
let saveMessageTimer = 0;
let isVirtualCheck = false;       
let isFirstRoomEntrance = true;   

let introTimer = 0;         
let introStage = 0;         
let introAlpha = 0;         
let isIntroActive = false;  

function preload() {
  loadGameResources(); 
}

function setup() {
  createCanvas(960, 540); 
  noSmooth(); 
  textFont('DungGeunMo'); 
  
  let savedData = localStorage.getItem("myPixelGame_Save");
  let hasSave = false; 
  
  if (savedData !== null) {
    let data = JSON.parse(savedData);
    gameState = data.gameState; 
    
    if (data.chrX !== undefined) chrX = data.chrX;
    if (data.chrY !== undefined) chrY = data.chrY;
    
    if (data.selectedFinalBoss !== undefined) {
      selectedFinalBoss = data.selectedFinalBoss;
    }
    
    if (data.bossStage !== undefined) {
      bossStage = data.bossStage;
    }
    
    direction = "south"; 
    hasSave = true; 
    console.log(`🎒 세이브 복구 완료! 보스 단계: STAGE ${bossStage}, 최종보스: ${selectedFinalBoss}`);
  }

  if (hasSave === false) {
    if (typeof initAuthUI === "function") {
      initAuthUI();
      console.log("🔑 세이브가 없으므로 로그인 UI를 활성화합니다.");
    }
  } else {
    let authInputField = select('#magic-input');
    if (authInputField) authInputField.hide();
    console.log("🎉 세이브 데이터 로드 성공! 로그인 화면을 패스하고 방으로 즉시 워프합니다.");
  }
}

function draw() { 
  background(0); 
textFont(myFont);
  if (gameState === "INTRO_TEXT") {
    drawIntroTextScene();
  }
  else if (gameState === "OUTRO_TEXT") {
    drawOutroTextScene();
  }
  else if (gameState === "TITLE" || gameState === "AUTH" || gameState === "HOW_TO_PLAY" || gameState === "PLAY_READY") {
    loadTitle(); 
  } 
  else if (gameState === "ROOM") {
    loadRoom();   
    
    if (isFirstRoomEntrance === true) {
      startDialogue([
        "나: ...머리가 깨질 것처럼 아프다. 대체 몇 시간이나 잔 거지?",
        "나: 그런데 여긴 어디지? 이 곳은 내 방이 아니다. 모든 것이 이질적이게 보인다.",
        "???: 당연하지. 네가 알던 현실의 공간이 아니니까.",
        "나: 누, 누구야? 저 둥둥 떠다니는 빛은 대체... 내가 아직 잠에서 덜 깬 걸까?",
        "빛: 꿈이라고 생각해도 좋아. 이곳은 '림보'. 네 의식이 완전히 끊어지기 전, 희미하게 붙잡고 있는 마지막 경계야.",
        "나: 의식이 끊어져? 그저 피곤해서 잠든 게 아니었다고? 어제 분명히... 어라, 어제 내가 뭘 했더라?",
        "빛: 기억나지 않는 게 당연해. 네 인지가 필사적으로 그 순간의 충격을 외면하고 있으니까.",
        "빛: 나 역시 네가 자아낸 인지의 일부... 네가 차마 마주하지 못하고 도망친 기억의 한 부분일 뿐이야.",
        "나: 무슨 말인지 잘 모르겠어... 그저 집으로 돌아가고 싶어. 돌아가는 길은 어디야?",
        "빛: 돌아가고 싶다면, 네가 소중히 여겼던 행복한 추억뿐만 아니라, 네 안의 깊은 트라우마까지 전부 마주해야 해.",
        "나: 트라우마라고?",
        "빛: 이곳은 인지가 곧 현실이 되는 세계. 네가 가장 두려워하고 피하고 싶었던 기억들이 괴물이 되어 너를 가로막을 거야.",
        "빛: 네가 진실을 마주하길 거부한다면, 왜곡된 환각 속에 갇혀 영원히 이 방에서 깨어나지 못하겠지. 그건 영원한....",
        "나: 영원한 뭐? 제대로 말해봐.",
        "빛: 부디 네 기억 속에 흩어진 '감정'들을 무기 삼아, 그 지독한 트라우마를 깨부수길 바랄게. 그래야 비로소 눈을 뜰 수 있을테니.",
        "나: 잠시만, 눈을 뜬다니?, 나 지금 눈 뜨고 있잖아!",
        "...빛은 홀연히 사라졌다."
      ]);
      isFirstRoomEntrance = false; 
      console.log("💬 최초 룸 진입 대사 장전 완료!");
    }
  }
  else if (gameState === "FIELD") {
    loadField(); 
  }
  else if (gameState === "SHOP") {
    loadShop();
  }
  else if (gameState === "INVENTORY") {
    loadInventory(); 
  }
  else if (gameState === "BATTLE_RULE") {
    background(0); 
    
    if (typeof battle_rule !== 'undefined' && battle_rule) {
      image(battle_rule, 0, 0, width, height);
    } else if (typeof ruleImg !== 'undefined' && ruleImg) {
      image(ruleImg, 0, 0, width, height);
    } else {
      fill(255);
      textSize(20);
      textAlign(CENTER, CENTER);
      text("내면의 전투 규칙\n\n클릭하거나 엔터를 누르면 전투가 시작됩니다.", width / 2, height / 2);
    }
    
    let blink = frameCount % 30 < 15 ? 255 : 100;
    fill(240, 180, 205, blink);
    textSize(14);
    textAlign(CENTER, CENTER);
    text("[ 마우스 클릭 ] 또는 [ ENTER ] 키를 눌러 전투 개시", width / 2, height - 40);
  }
  else if (gameState === "BATTLE") {
    if (typeof loadBattle === "function") loadBattle(); 
  }
  else if (gameState === "ENDING") {
    drawTextEndingCredit();
  }

  drawDialogueWindow();
}

function drawIntroTextScene() {
  background(0); 
  
  push();
  textFont(myFont);
  textSize(22); 
  textAlign(CENTER, CENTER);
  textStyle(BOLD); 
  
  fill(255, 255, 255, introAlpha);
  noStroke();
  
  if (introStage === 0) {
    text("...얼마나 깊은 잠에 빠져 있었던 걸까.", width / 2, height / 2);
  } else if (introStage === 1) {
    text("지독하게 무겁고 차가운 어둠이 온몸을 짓누르고 있었다.", width / 2, height / 2);
  } else if (introStage === 2) {
    text("가까스로 정신을 차리며, 나는 천천히 눈을 떴다.", width / 2, height / 2);
  }

  introTimer++;

  if (introTimer < 60) {
    introAlpha += 4.5; 
  } 
  else if (introTimer > 140 && introTimer < 200) {
    introAlpha -= 4.5; 
  } 
  else if (introTimer >= 200) {
    introTimer = 0;
    introAlpha = 0;
    introStage++;
    
    if (introStage > 2) {
      gameState = "ROOM"; 
      console.log("🎬 인트로 독백 종료, ROOM 입장 완료!");
    }
  }
  pop();
}

function drawOutroTextScene() {
  background(0); 
  textFont(myFont);
  push();
  textFont("myFont");
  textSize(22); 
  textAlign(CENTER, CENTER);
  textStyle(BOLD); 
  
  fill(255, 255, 255, introAlpha);
  noStroke();
  
  if (introStage === 0) {
    text("거대했던 심연의 소음이 마침내 고요하게 흩어졌다.", width / 2, height / 2);
  } else if (introStage === 1) {
    text("내가 회피해 왔던 나의 일부들이 비로소 투명하게 보인다.", width / 2, height / 2);
  } else if (introStage === 2) {
    text("나를 떨게 만들던 두려움은 어느새 희미해졌고,", width / 2, height / 2);
  } else if (introStage === 3) {
    text("무거웠던 눈꺼풀 위로 따스한 현실의 햇살이 비추어 오고 있다.", width / 2, height / 2);
  } else if (introStage === 4) {
    text("이제, 진짜 잠에서 깨어날 시간인 것 같다.", width / 2, height / 2);
  }

  introTimer++;

  if (introTimer < 50) {
    introAlpha += 5.1; 
  } 
  else if (introTimer > 130 && introTimer < 180) {
    introAlpha -= 5.1; 
  } 
  else if (introTimer >= 180) {
    introTimer = 0;
    introAlpha = 0;
    introStage++;
    
    if (introStage > 4) {
      gameState = "ENDING"; 
      console.log("🎬 아웃트로 독백 마감 완료. 텍스트 엔딩 크레딧 화면을 출력합니다.");
    }
  }
  pop();
}

function drawTextEndingCredit() {
  background(5, 5, 10); 
  textFont(myFont);
  push();
  textAlign(CENTER, CENTER);
  
  fill(255, 215, 0); 
  textSize(36);
  textStyle(BOLD);
  text("Lost Nap - Fin", width / 2, 80);
  
  stroke(255, 215, 0, 80);
  strokeWeight(1.5);
  line(width / 2 - 150, 115, width / 2 + 150, 115);
  noStroke();

  fill(240, 235, 245);
  textSize(18);
  text("제작", width / 2, 170);
  fill(185, 170, 200);
  textSize(15);
  text("숭실대학교 일어일문학과 김지안 & 글로벌미디어학부 정다경", width / 2, 195);
  
  fill(240, 235, 245);
  textSize(18);
  text("소감", width / 2, 245);
  fill(185, 170, 200);
  textSize(15);
  text("김지안 - 힘들었지만 즐거운 경험이었습니다 \n 정다경 - 미래에 도움이 될 경험을 한 것 같습니다", width / 2, 290);

  fill(245, 220, 240);
  textSize(14);
  text("Lost Nap을 플레이해주셔서 감사합니다.", width / 2, 335);

  let btnX = width / 2;
  let btnY = 430;
  let btnW = 280;
  let btnH = 46;

  if (mouseX > btnX - btnW / 2 && mouseX < btnX + btnW / 2 && mouseY > btnY - btnH / 2 && mouseY < btnY + btnH / 2) {
    fill(60, 40, 75); 
    stroke(240, 180, 205); 
    strokeWeight(2);
  } else {
    fill(25, 20, 35); 
    stroke(120, 105, 135); 
    strokeWeight(1.5);
  }
  
  rectMode(CENTER);
  rect(btnX, btnY, btnW, btnH, 6);
  
  noStroke();
  fill(255, 245, 235);
  textSize(16);
  textStyle(BOLD);
  text("다시 플레이 하시겠습니까?", btnX, btnY);
  pop();
}

function mousePressed() {
  if (bgm && !bgm.isPlaying()) {
    bgm.loop(); 
  }

  if (isDialogueActive) {
    if (typeof dialogueMousePressed === "function") dialogueMousePressed();
    return; 
  }

  if (gameState === "ENDING") {
    let btnX = width / 2;
    let btnY = 430;
    let btnW = 280;
    let btnH = 46;

    if (mouseX > btnX - btnW / 2 && mouseX < btnX + btnW / 2 && mouseY > btnY - btnH / 2 && mouseY < btnY + btnH / 2) {
      if (isVirtualCheck) return; 

      localStorage.clear(); 
      
      isFirstRoomEntrance = true;
      if (typeof bossStage !== 'undefined') bossStage = 1;
      
      if (typeof gameMode !== 'undefined') gameMode = "TITLE";
      gameState = "TITLE"; 
      
      console.log("🔄 [완벽 초기화 완료] 타이틀 화면으로 복귀합니다!");
      
      window.location.reload();
      return;
    }
  }

  if (gameState === "BATTLE_RULE") {
    if (isVirtualCheck) return;
    if (typeof startBattleMode === "function") {
      startBattleMode();
    } else {
      gameState = "BATTLE";
    }
    return;
  }

  if (gameState === "TITLE" || gameState === "AUTH" || gameState === "HOW_TO_PLAY") {
    titleMousePressed(); 
    return; 
  }
  else if (gameState === "ROOM") {
    mousePressedInRoom(); 
    return;
  }
  else if (gameState === "INVENTORY") {
    inventoryMousePressed(); 
    return;
  }
  else if (gameState === "FIELD") {
    mousePressedInField(); 
    return;
  }
  else if (gameState === "SHOP") {
    shopMousePressed();
    return;
  }
  else if (gameState === "BATTLE") {
    if (typeof battleMousePressed === "function") battleMousePressed();
    return;
  }
}

function keyPressed() {
  if (key === 's' || key === 'S') {
    if (gameState === "INTRO_TEXT") {
      gameState = "ROOM";
      introTimer = 0; introStage = 99; return; 
    }
    if (gameState === "OUTRO_TEXT") {
      gameState = "ENDING";
      introTimer = 0; introStage = 99;
      return;
    }
    if (isDialogueActive) {
      isDialogueActive = false; dialogueList = []; currentDialogueIdx = 0; return; 
    }
  }

  if (gameState === "BATTLE_RULE") {
    if (keyCode === ENTER) {
      if (typeof startBattleMode === "function") {
        startBattleMode();
      } else {
        gameState = "BATTLE";
      }
    }
    return;
  }

  if (gameState === "AUTH") {
    titleKeyPressed();
  } 
  else if (gameState === "ROOM") {
    if (key === 'p' || key === 'P') {
      gameState = "INVENTORY";
    }
  }
  else if (gameState === "INVENTORY") {
    if (key === 'p' || key === 'P') {
      if (typeof selected !== "undefined") selected = null; 
      gameState = "ROOM";
    }
  }
  else if (gameState === "BATTLE") {
    if (typeof battleKeyPressed === "function") battleKeyPressed();
  }
}

function mouseMoved() {
  let isClickable = false;
  isVirtualCheck = true; 

  if (gameState === "ROOM") {
    isClickable = mousePressedInRoom();
  } 
  else if (gameState === "FIELD") {
    isClickable = mousePressedInField();
  } 
  else if (gameState === "INVENTORY") {
    isClickable = inventoryMousePressed();
  } 
  else if (gameState === "SHOP") {
    isClickable = shopMousePressed();
  }
  else if (gameState === "BATTLE") {
    if (typeof battleMousePressed === "function") isClickable = battleMousePressed();
  }
  else if (gameState === "ENDING") {
    let btnX = width / 2; let btnY = 430; let btnW = 280; let btnH = 46;
    if (mouseX > btnX - btnW / 2 && mouseX < btnX + btnW / 2 && mouseY > btnY - btnH / 2 && mouseY < btnY + btnH / 2) {
      isClickable = true;
    }
  }

  isVirtualCheck = false;

  if (isClickable === true) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}