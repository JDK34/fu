// title.js 최종 통합 완결판
let gameMode = "TITLE"; // TITLE, AUTH, HOW_TO_PLAY, PLAY_READY, BOSS_SELECT
let selectedFinalBoss = "B1"; // 💡 유저의 두려움에 따라 결정될 최종 보스 형태 (기본값 B1)

function loadTitle() {

  if (gameMode === "AUTH") {
    background(30); // 회색 먹통 방지 백그라운드 강제 보정
    if (typeof updateUIPositions === "function") updateUIPositions();
    
    // 💡 [핵심 보존] AUTH 모드일 때 투명하게 숨겨진 입력창과 버튼들을 화면에 확실히 드러냅니다.
    if (typeof idInput !== "undefined" && idInput) idInput.show();
    if (typeof pwInput !== "undefined" && pwInput) pwInput.show();
    if (typeof loginBtn !== "undefined" && loginBtn) loginBtn.show();
    if (typeof goToRegisterBtn !== "undefined" && goToRegisterBtn) goToRegisterBtn.show();
  }

  if (gameMode === "TITLE") {
    if (titleImg) image(titleImg, 0, 0, width, height);
    
  } else if (gameMode === "AUTH") {
    if (typeof drawAuthScreen === "function") drawAuthScreen();

  } else if (gameMode === "HOW_TO_PLAY") {
    if (ruleImg) image(ruleImg, 0, 0, width, height);
    
  } 
  // 💡 로그인 성공 직후 진입하는 구역
  else if (gameMode === "PLAY_READY") {
    // 💡 [안전장치] 보스 선택 창으로 넘어가기 전에 로그인 창들이 보인다면 완벽히 숨겨줍니다.
    if (typeof hideAllAuthDOM === "function") hideAllAuthDOM();
    
    // 💥 [딜레이 박멸 및 흐름 연결] 로그인 창을 닫자마자 0초 만에 무의식 질문 창으로 전환합니다.
    gameMode = "BOSS_SELECT";
    console.log("🔐 로그인 성공! 두려움 질문 선택지(BOSS_SELECT) 화면으로 즉시 스위칭합니다.");
    
  } 
  // 🎨 두려움 질문 오버레이 화면 연출 구역
  else if (gameMode === "BOSS_SELECT") {
    background(20, 15, 30);
    
    push();
    if (typeof myFont !== 'undefined') textFont(myFont);
    textAlign(CENTER, CENTER);
    
    // 질문 대화창 출력
    fill(235, 220, 245);
    textSize(24);
    text("“당신에게 가장 두려운 것은 무엇인가요?”", width / 2, height / 2 - 100);
    
    textSize(14);
    fill(160, 140, 180);
    text("당신의 깊은 무의식이 마지막 시련의 형태를 결정합니다.", width / 2, height / 2 - 60);
    
    // 선택지 버튼 디자인 (3개 좌우 정렬 배열)
    let btnW = 220;
    let btnH = 50;
    let btnY = height / 2 + 20;
    let startX = width / 2 - 260; // 버튼 간 균등 간격 배치
    
    let options = [
      { type: "B1", title: "1. 소외와 고립" },
      { type: "B2", title: "2. 무능력과 실패" },
      { type: "B3", title: "3. 무개성" }
    ];
    
    for (let i = 0; i < options.length; i++) {
      let x = startX + (i * 260);
      
      // 마우스 오버 시 하이라이트 효과 피드백 연산
      if (mouseX > x - btnW/2 && mouseX < x + btnW/2 && mouseY > btnY - btnH/2 && mouseY < btnY + btnH/2) {
        fill(65, 45, 85);
        stroke(240, 180, 205); // 인디고 핑크 테두리
      } else {
        fill(35, 25, 45);
        stroke(120, 105, 135);
      }
      strokeWeight(2);
      rectMode(CENTER);
      rect(x, btnY, btnW, btnH, 8);
      
      // 텍스트 정밀 출력
      noStroke();
      fill(245, 230, 250);
      textSize(16);
      text(options[i].title, x, btnY );
      textSize(12);
      
    }
    pop();
  }
}

// 마우스 클릭 시 화면 전환 제어
function titleMousePressed() {
  if (gameMode === "TITLE") {
    let btnX1 = (700 / 960) * width;
    let btnX2 = (920 / 960) * width;
    
    let startY1 = (330 / 540) * height;
    let startY2 = (380 / 540) * height;
    
    let ruleY1 = (400 / 540) * height;
    let ruleY2 = (450 / 540) * height;

    // Game Start 클릭 감지 ➔ 로그인 화면 진입
    if (mouseX > btnX1 && mouseX < btnX2 && mouseY > startY1 && mouseY < startY2) {
      if (isVirtualCheck) return true;
      gameMode = "AUTH";
      if (typeof switchAuthScreen === "function") {
        switchAuthScreen("LOGIN"); 
      }
      return true;
    }
    
    // How to Play 클릭 감지
    if (mouseX > btnX1 && mouseX < btnX2 && mouseY > ruleY1 && mouseY < ruleY2) {
      if (isVirtualCheck) return true;
      gameMode = "HOW_TO_PLAY";
      return true;
    }
      
  } else if (gameMode === "HOW_TO_PLAY") {
    if (isVirtualCheck) return true;
    gameMode = "TITLE";
    return true;
  } 
  // 💡 질문 화면 선택지 마우스 클릭 최종 판정 구역
  else if (gameMode === "BOSS_SELECT") {
    let btnW = 220;
    let btnH = 50;
    let btnY = height / 2 + 20;
    let startX = width / 2 - 260;
    
    let types = ["B1", "B2", "B3"];
    
    for (let i = 0; i < types.length; i++) {
      let x = startX + (i * 260);
      if (mouseX > x - btnW/2 && mouseX < x + btnW/2 && mouseY > btnY - btnH/2 && mouseY < btnY + btnH/2) {
        if (isVirtualCheck) return true;
        
        selectedFinalBoss = types[i]; // 무의식 두려움 선택 유형 변수값 즉시 저장
        console.log("최종 보스 선택 완료:", selectedFinalBoss);
        
        // 💡 [안전 조치] 최종 선택 완료 후 혹시 모를 잔여 로그인창 찌꺼기 완벽 차단
        if (typeof hideAllAuthDOM === "function") hideAllAuthDOM();
        
        // 💥 [핵심 유기적 연결] 선택지를 정하자마자 지체 없이 암전 프롤로그 독백 씬으로 즉시 밀어 넣습니다!
        introTimer = 0;
        introStage = 0;
        introAlpha = 0;
        gameState = "INTRO_TEXT"; // ➔ sketch.js의 시적 독백 타이머 작동 구역으로 워프
        console.log("🌌 두려움 인지 완료. 림보의 경계, 암전 프롤로그 인트로를 시작합니다.");
        
        return true;
      }
    }
  }
  return false;
}

// 브라우저 창 크기 조절 시 리사이징 이벤트 핸들러 고정
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (typeof updateUIPositions === "function") updateUIPositions();
}