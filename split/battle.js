// =========================================================================
// 1. 이미지 및 환경 변수 (외부 로드 가정)
// =========================================================================
let playerHP = 300;
let playerMaxHP = 300;
let playerState = "NORMAL"; 
let playerBonusDamage = 0;  

let cakeBuffActive = false;

let coolAttack = 0;
let coolHeal = 0;
let coolDefense = 0;

const COOL_ATTACK_MAX = 2.0;
const COOL_HEAL_MAX = 6.0;    
const COOL_DEFENSE_MAX = 9.0; 

// --- 3. 보스 시스템 변수 ---
let bossStage = 1; 
let bossHP = 500;
let bossMaxHP = 500;
let bossActionName = "";
let bossActionTimer = 0;
let bossFullCastingTime = 0;
let bossState = "CASTING";  // CASTING, ATTACKING, ATTACKED, DYING, DEAD
let bossStateTimer = 0;     

// --- 4. UI 및 입력 변수 ---
let hiddenInput;      
let inputBuffer = ""; 
let battleLog = "전투가 시작되었습니다. 트라우마에 맞서세요.";

// --- 5. 애니메이션 및 연출 제어 변수 ---
let b1UltFrame = 1; 
let b1UltTimer = 0; 
let lastAttackWasUltimate = false; 
let shakeAmount = 0; 
let healFlashTimer = 0; 

let stageStartTimer = 3.0; 
let victoryStep = 0; 
let screenTransitionCool = 0; 

// =========================================================================
// 🎨 감성적인 보라·파스텔 톤 테마 컬러 정의
// =========================================================================
const COLOR_BG_PANEL   = [35, 25, 45, 210];  
const COLOR_TEXT_MAIN  = [235, 220, 245];    
const COLOR_HIGHLIGHT  = [240, 180, 205];    
const COLOR_PLAYER_HP  = [185, 140, 210];    
const COLOR_BOSS_HP     = [75, 55, 95];       
const COLOR_BAR_BG     = [25, 18, 32];       
const COLOR_SKILL_READY = [215, 190, 240];   
const COLOR_SKILL_COOL   = [120, 105, 135];   

// =========================================================================
// 🔄 전투 진입/초기화 함수
// =========================================================================
function startBattleMode() {
  if (typeof myFont !== 'undefined') textFont(myFont);

  if (!hiddenInput) {
    hiddenInput = createInput('');
    hiddenInput.position(-1000, -1000); 
  }
  hiddenInput.value("");
  hiddenInput.elt.focus();

  let savedData = localStorage.getItem("myPixelGame_Save");
  if (savedData !== null) {
    let data = JSON.parse(savedData);
    if (data.bossStage !== undefined) {
      bossStage = data.bossStage; 
    }
  }

  initBattle(); 
  
  stageStartTimer = 3.0; 
  bossState = "CASTING";
  gameState = "BATTLE"; 
  console.log(`[전투 기동] STAGE ${bossStage} 전투를 시작합니다.`);
}

function initBattle() {
  if (typeof myFont !== 'undefined') textFont(myFont);
  
  playerHP = 300;
  playerState = "NORMAL";
  playerBonusDamage = 0;
  coolAttack = 0;
  coolHeal = 0;
  coolDefense = 0;
  
  if (bossStage === 1) {
    bossMaxHP = 500;
    battleLog = "전투가 시작되었습니다. 트라우마에 맞서세요.";
  } else if (bossStage === 2) {
    bossMaxHP = 900;
    battleLog = "초반 보스를 극복했습니다! [자기연민]이 [심호흡] 스킬로 각성합니다.";
  } else if (bossStage === 3) {
    bossMaxHP = 1200;
    battleLog = "중간 보스를 극복했습니다! [감정의마비]가 [선긋기] 스킬로 각성합니다.";
  } else {
    bossStage = 3;
    bossMaxHP = 1200;
    battleLog = "마지막 심연의 기억과 다시 마주합니다.";
  }

  bossHP = bossMaxHP;
  bossState = "CASTING";
  bossStateTimer = 0;
  victoryStep = 0; 
  screenTransitionCool = 0; 
  
  if (hiddenInput) hiddenInput.value("");
  inputBuffer = "";
  
  stageStartTimer = 3.0; 
  setNextBossPattern();
}

// =========================================================================
// 🎨 메인 루프 연동
// =========================================================================
function loadBattle() {
  let dt = deltaTime / 1000;

  if (screenTransitionCool > 0) {
    screenTransitionCool--;
  }

  updateTimers(dt);
  
  if (healFlashTimer > 0 && !(typeof showSkillBook !== 'undefined' && showSkillBook)) { 
    healFlashTimer -= dt;
    if (healFlashTimer < 0) healFlashTimer = 0;
  }

  let isSkillBookOpen = (typeof showSkillBook !== 'undefined' && showSkillBook);
  let stopInput = (bossState === "DYING" || bossState === "DEAD" || playerHP <= 0);
  
  if (frameCount % 30 === 0 && !stopInput && !isSkillBookOpen) {
    if (hiddenInput && hiddenInput.elt && typeof hiddenInput.elt !== 'undefined') {
      hiddenInput.elt.focus();
    }
  }

  if (!stopInput) {
    if (hiddenInput && typeof hiddenInput.value === 'function') {
      inputBuffer = hiddenInput.value();
    }
  } else {
    if (hiddenInput) hiddenInput.value("");
    inputBuffer = "";
  }

  push(); 

  if (shakeAmount > 0) {
    let shakeX = random(-shakeAmount, shakeAmount);
    let shakeY = random(-shakeAmount, shakeAmount);
    translate(shakeX, shakeY);
    
    if (!isSkillBookOpen) {
      shakeAmount *= 0.9; 
      if (shakeAmount < 0.1) shakeAmount = 0;
    }
  }

  let centerX = width / 2;
  let centerY = height / 2;
  translate(centerX, centerY);
  scale(2.8); 
  translate(-centerX, -centerY); 

  if (typeof battle_back !== 'undefined' && battle_back) {
    image(battle_back, 0, 0, width, height);
  } else {
    background(30); 
  }
  
  drawCharacters();
  
  if (shakeAmount > 15 && bossState === "ATTACKING") {
    let redAlpha = map(shakeAmount, 15, 60, 30, 150); 
    fill(255, 0, 50, redAlpha);
    rectMode(CORNER);
    rect(0, 0, width, height);
  }
  
  if (healFlashTimer > 0) {
    let healAlpha = map(healFlashTimer, 0, 0.5, 0, 120); 
    fill(COLOR_PLAYER_HP[0], COLOR_PLAYER_HP[1], COLOR_PLAYER_HP[2], healAlpha); 
    rectMode(CORNER);
    rect(0, 0, width, height);
  }
  
  pop(); 
  
  drawUI();
  
  drawBossDeathOverlay();  
  drawStageStartOverlay(); 
  drawGameOverOverlay();   
  if (typeof drawSkillBookOverlay === 'function') {
    drawSkillBookOverlay(); 
  }
}

// =========================================================================
// 시스템 핵심 로직 함수들
// =========================================================================
function updateTimers(dt) {
  if (typeof myFont !== 'undefined') textFont(myFont);
  if (playerHP <= 0) return;
  if (typeof showSkillBook !== 'undefined' && showSkillBook) return;

  if (coolAttack > 0) coolAttack -= dt;
  if (coolHeal > 0) coolHeal -= dt;
  if (coolDefense > 0) coolDefense -= dt;

  if (coolAttack < 0) coolAttack = 0;
  if (coolHeal < 0) coolHeal = 0;
  if (coolDefense < 0) coolDefense = 0;

  if (bossStateTimer > 0) {
    bossStateTimer -= dt;
    if (bossStateTimer <= 0) {
      bossStateTimer = 0;
      if (bossState === "ATTACKING") {
        bossState = "CASTING";
        setNextBossPattern();
      }
      else if (bossState === "ATTACKED") {
        if (bossHP > 0) bossState = "CASTING";
      }
      else if (bossState === "DYING") {
        bossState = "DEAD";
        bossStateTimer = 9999;
        screenTransitionCool = 25; 
      }
    }
  }

  if (stageStartTimer > 0) {
    stageStartTimer -= dt;
    if (stageStartTimer < 0) stageStartTimer = 0;
  }

  if ((bossState === "CASTING" || bossState === "ATTACKED") && bossHP > 0 && playerHP > 0) {
    if (stageStartTimer <= 0) {
      bossActionTimer -= dt;
    }
    if (bossActionTimer <= 0) {
      executeBossAttack();
    }
  }
}

function prepareNextStageState() {
  bossStage++; 
  screenTransitionCool = 20;
  gameState = "FIELD"; 
  
  let savedData = localStorage.getItem("myPixelGame_Save");
  let data = {};
  if (savedData !== null) {
    data = JSON.parse(savedData);
  }
  
  data.gameState = "FIELD";
  data.bossStage = bossStage; 
  
  if (typeof fieldChrX !== 'undefined') data.fieldChrX = fieldChrX;
  if (typeof fieldChrY !== 'undefined') data.fieldChrY = fieldChrY;
  if (typeof selectedFinalBoss !== 'undefined') data.selectedFinalBoss = selectedFinalBoss;
  
  localStorage.setItem("myPixelGame_Save", JSON.stringify(data));
  console.log(`💾 STAGE ${bossStage} 세이브 완료.`);
}

function getBossName() {
  if (typeof myFont !== 'undefined') textFont(myFont);
  if (bossStage === 1) return "자아 부정";
  if (bossStage === 2) return "무기력";
  
  if (bossStage === 3) {
    let bossType = (typeof selectedFinalBoss !== 'undefined') ? selectedFinalBoss : "B1";
    if (bossType === "B1") return "소외와 고립";
    if (bossType === "B2") return "실패";
    if (bossType === "B3") return "무개성";
  }
  return "심연의 괴물";
}

function executeBossAttack() {
  if (typeof myFont !== 'undefined') textFont(myFont);
  bossState = "ATTACKING";
  bossStateTimer = 1.0; 

  lastAttackWasUltimate = bossActionName.includes("궁극기");
  let isUltimate = lastAttackWasUltimate;

  if (playerState === "NUMB") {
    if (bossStage === 3) {
      if (isUltimate) {
        let reducedDamage = 45; 
        playerHP -= reducedDamage;
        battleLog = `선긋기로 방어벽을 쳤지만 괴물의 궁극기가 벽을 흔듭니다! (-${reducedDamage} HP)`;
        shakeAmount = 10; 
      } else {
        playerBonusDamage += 30; 
        battleLog = "선긋기 성공! 괴물의 일반 공격을 완벽히 막아내고 힘을 비축했습니다! (다음 공격력 증가)";
      }
    } else {
      battleLog = "마음을 마비시켜 괴물의 공격을 흔적도 없이 받아냈습니다!";
    }
    playerState = "NORMAL"; 
  } 
  else {
    let damage = 60; 
    shakeAmount = 20; 

    if (bossStage === 1) {
      if (isUltimate) {
        damage = 80; 
        battleLog = `괴물의 끔찍한 기억에 직격당했습니다! (-${damage} HP)`;
        shakeAmount = 35; 
      } else {
        damage = 60; 
        battleLog = `괴물의 자아 부정의 속삭임에 정신이 갉아먹혔습니다. (-${damage} HP)`;
      }
    } 
    else if (bossStage === 2) {
      if (isUltimate) {
        damage = 90; 
        battleLog = `깊은 심연의 무기력이 온몸을 덮칩니다! (-${damage} HP)`;
        shakeAmount = 40; 
      } else {
        damage = 70; 
        battleLog = `괴물의 공격에 정신이 아득해집니다. (-${damage} HP)`;
      }
      playerState = "LETHARGY";
      battleLog += " [무기력] 상태에 빠집니다.";
    } 
    else if (bossStage === 3) {
      if (isUltimate) {
        damage = 120; 
        battleLog = `가위질에 마음의 연결이 싹둑 잘려나갔습니다! (-${damage} HP)`;
        shakeAmount = 50; 
      } else {
        damage = 95; 
        battleLog = `고립의 벽에 가로막혀 큰 충격을 받았습니다! (-${damage} HP)`;
      }
    }
    playerHP -= damage;
  }

  if (playerHP <= 0) {
    playerHP = 0;
    battleLog = "정신이 완전히 무너졌습니다. DEFEAT";
    shakeAmount = 60; 
  }
}

function setNextBossPattern() {
  bossState = "CASTING";
  bossStateTimer = 0; 
  if (typeof myFont !== 'undefined') textFont(myFont);

  let actionDelay = 1.5;

  if (bossStage === 1) {
    if (random(100) < 30) {
      bossActionName = "궁극기: 거부당한 기억";
      bossActionTimer = 5.0 + actionDelay; 
    } else {
      bossActionName = "자아 부정의 속삭임";
      bossActionTimer = 6.5 + actionDelay;
    }
  } else if (bossStage === 2) {
    if (random(100) < 35) {
      bossActionName = "궁극기: 심연의 무기력";
      bossActionTimer = 4.5 + actionDelay; 
    } else {
      bossActionName = "일반 공격: 하품하기";
      bossActionTimer = 6.0 + actionDelay;
    }
  } else if (bossStage === 3) {
    if (random(100) < 40) {
      bossActionName = "궁극기: 시선의 속박";
      bossActionTimer = 4.0 + actionDelay;
    } else {
      bossActionName = "고립의 벽 세우기";
      bossActionTimer = 5.5 + actionDelay;
    }
  }
  bossFullCastingTime = bossActionTimer;
  b1UltFrame = 1;
  b1UltTimer = 0;
}

// =========================================================================
// ⌨️ 키 입력 처리 인터페이스 (엔터키 팅김 버그 핵심 수리 완료)
// =========================================================================
function battleKeyPressed() {
  if (typeof myFont !== 'undefined') textFont(myFont);
  
  // 스킬북 열기 단축키
  if (key === 'b' || key === 'B' || keyCode === TAB) {
    if (typeof showSkillBook !== 'undefined') {
      showSkillBook = !showSkillBook;
      if (!showSkillBook && hiddenInput) hiddenInput.elt.focus(); 
    }
    return false; 
  }

  if (typeof showSkillBook !== 'undefined' && showSkillBook) return;
  
  // 승리 화면 연출 중 엔터 입력 처리
  if (bossState === "DEAD") {
    if (keyCode === ENTER) {
      if (screenTransitionCool > 0) return false; 
      handleVictoryProgress();
    }
    return false; 
  }

  if (bossState === "DYING") return false;

  // 패배 시 재시작
  if (playerHP <= 0) {
    if (key === 'r' || key === 'R') {
      initBattle();
    }
    return;
  }

  // 개발자 치트키 구역 (인풋창이 비어있을 때만 작동)
  if (inputBuffer.trim() === "") { 
    if (key === '1') { skipToBossStage(1, 500, "개발자 치트: 1단계 이동"); return; }
    if (key === '2') { skipToBossStage(2, 900, "개발자 치트: 2단계 이동"); return; }
    if (key === '3') { skipToBossStage(3, 1200, "개발자 치트: 3단계 이동"); return; }
    if (key === '4') {
      if (bossHP > 0 && bossState !== "DEAD" && bossState !== "DYING") {
        bossHP = 0;
        battleLog = `[개발자 치트] 내면의 괴물에게 일격을 가했습니다!`;
        checkBossDeath(); 
      }
      return;
    }
  }

  // =========================================================================
  // 🔥 [핵심 추가] 주문 입력 엔터키(ENTER) 핸들러 완벽 복구 구역
  // =========================================================================
  if (keyCode === ENTER) {
    let skillCmd = inputBuffer.trim();
    
    // 1. 공격 스킬: 매듭끊기
    if (skillCmd === "매듭끊기") {
      if (coolAttack > 0) {
        battleLog = "아직 스킬의 쿨타임이 채워지지 않았습니다.";
      } else {
        let baseDmg = 80;
        let finalDmg = baseDmg + playerBonusDamage;
        bossHP -= finalDmg;
        battleLog = `[매듭끊기] 주문 성공! 괴물에게 강력한 가위질을 시전했습니다! (-${finalDmg} HP)`;
        playerBonusDamage = 0; // 버프 초기화
        coolAttack = COOL_ATTACK_MAX;
        triggerBossHit();
        checkBossDeath();
      }
    }
    // 2. 치유 스킬: 자기연민 / 심호흡
    else if ((bossStage < 2 && skillCmd === "자기연민") || (bossStage >= 2 && skillCmd === "심호흡")) {
      if (coolHeal > 0) {
        battleLog = "아직 치유를 시도하기엔 마음의 준비가 부족합니다(쿨타임).";
      } else {
        let healAmount = bossStage >= 2 ? 120 : 70;
        playerHP += healAmount;
        if (playerHP > playerMaxHP) playerHP = playerMaxHP;
        healFlashTimer = 0.5;
        coolHeal = COOL_HEAL_MAX;
        
        if (bossStage >= 2 && playerState === "LETHARGY") {
          playerState = "NORMAL";
          battleLog = `[심호흡] 깊은 숨을 들이쉬어 체력을 회복하고 [무기력] 상태를 해제했습니다! (+${healAmount} HP)`;
        } else {
          battleLog = `[${skillCmd}] 주문 성공! 흩어진 마음을 다잡고 생명력을 회복합니다. (+${healAmount} HP)`;
        }
      }
    }
    // 3. 방어 스킬: 감정의마비 / 선긋기
    else if ((bossStage < 3 && skillCmd === "감정의마비") || (bossStage === 3 && skillCmd === "선긋기")) {
      if (coolDefense > 0) {
        battleLog = "방어벽을 다시 세우기 위해 평정심을 찾는 중입니다.";
      } else {
        playerState = "NUMB";
        coolDefense = COOL_DEFENSE_MAX;
        battleLog = `[${skillCmd}] 주문 성공! 방어 태세를 취해 괴물의 다음 공격을 무효화할 준비를 합니다.`;
      }
    }
    // 4. 주문 오타 예외 처리
    else if (skillCmd !== "") {
      battleLog = `"${skillCmd}"... 주문의 철자가 잘못되었거나 현재 사용할 수 없는 각성기입니다.`;
    }

    // 엔터 후 인풋창 비우기 변환
    if (hiddenInput) hiddenInput.value("");
    inputBuffer = "";
    return false;
  }
}

function battleMousePressed() {
  if (typeof isVirtualCheck !== 'undefined' && isVirtualCheck === true) {
    return false;
  }
  if (bossState === "DEAD") {
    if (screenTransitionCool > 0) return true; 
    handleVictoryProgress();
    return true; 
  }
  return false;
}

function handleVictoryProgress() {
  screenTransitionCool = 15; 

  if (victoryStep < 2) {
    victoryStep++;
    console.log("🏆 보상 단계 이동 -> 현재 step:", victoryStep);
  } else {
    if (bossStage === 3) {
      bossStage = 4; 
      screenTransitionCool = 20; 
      
      let savedData = localStorage.getItem("myPixelGame_Save");
      let data = savedData !== null ? JSON.parse(savedData) : {};
      data.gameState = "ENDING"; 
      data.bossStage = 4;        
      localStorage.setItem("myPixelGame_Save", JSON.stringify(data));

      introTimer = 0;
      introStage = 0;
      introAlpha = 0;
      gameState = "OUTRO_TEXT"; 
      console.log("🌌 엔딩 독백으로 전환합니다.");
    } 
    else {
      prepareNextStageState(); 
    }
  }
}

function triggerBossHit() {
  if (bossHP > 0) {
    bossState = "ATTACKED";
    bossStateTimer = 0.5; 
    shakeAmount = 15;     
  }
}

function checkBossDeath() {
  if (typeof myFont !== 'undefined') textFont(myFont);
  
  if (bossHP <= 0) {
    bossHP = 0;
    bossState = "DYING";
    bossStateTimer = 1.8; 
    victoryStep = 0; 
    screenTransitionCool = 999; 

    if (bossStage === 1) {
      crystalCount = (typeof crystalCount !== 'undefined' ? crystalCount : 0) + 100; 
    } 
    else if (bossStage === 2) {
      crystalCount = (typeof crystalCount !== 'undefined' ? crystalCount : 0) + 300; 
    } 
  }
}

function drawCharacters() {
  let currentBossImg = null; 
  let currentDt = deltaTime / 1000;
  let isUltimate = bossActionName.includes("궁극기");
  let isSkillBookOpen = (typeof showSkillBook !== 'undefined' && showSkillBook);

  if (bossStage === 1) {
    if ((bossState === "DEAD" || bossState === "DYING") && typeof FB_Dead !== 'undefined') currentBossImg = FB_Dead;
    else if (bossState === "ATTACKED" && typeof FB_attacked !== 'undefined') currentBossImg = FB_attacked;
    else if (bossState === "ATTACKING" && typeof FB_nomal_attack !== 'undefined') {
      currentBossImg = isUltimate ? (typeof FB_ultimate !== 'undefined' ? FB_ultimate : FB_nomal_attack) : FB_nomal_attack;
    } 
    else if (typeof FB_standing !== 'undefined') currentBossImg = FB_standing; 
  } 
  else if (bossStage === 2) {
    if ((bossState === "DEAD" || bossState === "DYING") && typeof MB_Dead !== 'undefined') currentBossImg = MB_Dead;
    else if (bossState === "ATTACKED" && typeof MB_attacked !== 'undefined') currentBossImg = MB_attacked;
    else if (bossState === "ATTACKING" && typeof MB_nomal_attack !== 'undefined') {
      currentBossImg = isUltimate ? (typeof MB_ultimate !== 'undefined' ? MB_ultimate : MB_nomal_attack) : MB_nomal_attack;
    }
    else if (typeof MB_standing !== 'undefined') currentBossImg = MB_standing;
  } 
  else if (bossStage === 3) {
    let bossType = (typeof selectedFinalBoss !== 'undefined') ? selectedFinalBoss : "B1";

    if (bossType === "B1") {
      if (bossState === "DEAD" || bossState === "DYING") currentBossImg = typeof B1_dead !== 'undefined' ? B1_dead : null;
      else if (bossState === "ATTACKED") currentBossImg = typeof B1_attacked !== 'undefined' ? B1_attacked : null;
      else if (bossState === "ATTACKING") {
        if (isUltimate && typeof B1_ultimate1 !== 'undefined' && typeof B1_ultimate2 !== 'undefined') {
          if (!isSkillBookOpen) b1UltTimer += currentDt; 
          if (b1UltTimer >= 0.15) { 
            b1UltFrame = (b1UltFrame === 1) ? 2 : 1;
            b1UltTimer = 0;
          }
          currentBossImg = (b1UltFrame === 1) ? B1_ultimate1 : B1_ultimate2;
        } else {
          currentBossImg = typeof B1_nomalattack !== 'undefined' ? B1_nomalattack : null;
        }
      }
      else currentBossImg = typeof B1_standing !== 'undefined' ? B1_standing : null;
    } 
    else if (bossType === "B2") {
      if (bossState === "DEAD" || bossState === "DYING") currentBossImg = typeof B2_dead !== 'undefined' ? B2_dead : (typeof B2_standing !== 'undefined' ? B2_standing : null);
      else if (bossState === "ATTACKED") currentBossImg = typeof B2_attacked !== 'undefined' ? B2_attacked : null;
      else if (bossState === "ATTACKING") {
        currentBossImg = isUltimate ? (typeof B2_ultimate !== 'undefined' ? B2_ultimate : B2_attack) : B2_attack;
      }
      else currentBossImg = typeof B2_standing !== 'undefined' ? B2_standing : null;
    } 
    else if (bossType === "B3") {
      if (bossState === "DEAD" || bossState === "DYING") currentBossImg = typeof B3_dead !== 'undefined' ? B3_dead : (typeof B3_standing !== 'undefined' ? B3_standing : null);
      else if (bossState === "ATTACKED") currentBossImg = typeof B3_attacked !== 'undefined' ? B3_attacked : null;
      else if (bossState === "ATTACKING") {
        currentBossImg = isUltimate ? (typeof B3_ultimate !== 'undefined' ? B3_ultimate : B3_attack) : B3_attack;
      }
      else currentBossImg = typeof B3_standing !== 'undefined' ? B3_standing : null;
    }
  }

  if (currentBossImg) {
    let bossSize = 170; 
    let bossX = 480;  
    let bossY = 210; 
    
    if (bossState === "DYING") {
      let currentAlpha = map(bossStateTimer, 1.8, 0, 255, 0);
      tint(255, currentAlpha); 
    }
    
    image(currentBossImg, bossX, bossY, bossSize, bossSize);
    noTint();
  }

  let currentTxt = inputBuffer.trim();
  let currentHeroImg = typeof mainchar_standing !== 'undefined' ? mainchar_standing : null;

  if (currentTxt === "매듭끊기" && typeof mainchar_cut !== 'undefined') currentHeroImg = mainchar_cut;
  else if (currentTxt === "자기연민" && typeof mainchar_heal1 !== 'undefined') currentHeroImg = mainchar_heal1;
  else if (currentTxt === "심호흡" && typeof mainchar_heal2 !== 'undefined') currentHeroImg = mainchar_heal2;
  else if (currentTxt === "감정의마비" && typeof mainchar_shield1 !== 'undefined') currentHeroImg = mainchar_shield1;
  else if (currentTxt === "선긋기" && typeof mainchar_shield2 !== 'undefined') currentHeroImg = mainchar_shield2;

  if (currentHeroImg) {
    let playerSize = 170; 
    let playerX = 280;  
    let playerY = 210; 
    image(currentHeroImg, playerX, playerY, playerSize, playerSize);
  }
}

function drawUI() {
  push(); 
  if (typeof myFont !== 'undefined') textFont(myFont);
  rectMode(CORNER);
  
  let isSkillBookOpen = (typeof showSkillBook !== 'undefined' && showSkillBook);

  fill(20, 15, 30, 120);
  rect(0, 0, width, 45);

  fill(COLOR_TEXT_MAIN[0], COLOR_TEXT_MAIN[1], COLOR_TEXT_MAIN[2]);
  textSize(15);
  textAlign(CENTER, CENTER);
  text(`◆   STAGE ${bossStage}   ◆`, width / 2, 22);

  if (bossState !== "DEAD" && bossState !== "DYING" && bossHP > 0 && playerHP > 0) {
    textAlign(CENTER, CENTER);
    fill(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2]);
    textSize(15); 
    textStyle(BOLD); 
    
    if (isSkillBookOpen) {
      text(`── ⚠️ ${bossActionName} 준비 중 (기억 일시정지) ──`, width / 2, 70);
    } else {
      text(`── ⚠️ ${bossActionName} 시전 중 (${bossActionTimer.toFixed(1)}초 전) ──`, width / 2, 70);
    }
    textStyle(NORMAL);
    
    let castBarWidthMax = 320; 
    let castBarHeight = 8;
    
    fill(COLOR_BAR_BG);
    rect(width / 2 - castBarWidthMax / 2, 90, castBarWidthMax, castBarHeight, 2);
    fill(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2], 200); 
    let barWidth = map(bossActionTimer, 0, bossFullCastingTime, 0, castBarWidthMax);
    rect(width / 2 - castBarWidthMax / 2, 90, barWidth, castBarHeight, 2);
  }

  fill(245, 230, 250);
  textSize(15);
  textAlign(CENTER, CENTER);
  if (bossState === "DYING") {
    text("내면의 괴물이 비명을 지르며 붕괴하고 있습니다...!", width / 2, height - 195);
  } else {
    text(battleLog, width / 2, height - 195);
  }

  let panelHeight = 130;
  let hpBarY = height - panelHeight - 40; 
  let hpBarWidth = 280;          
  let hpBarHeight = 18;                  

  fill(COLOR_TEXT_MAIN[0], COLOR_TEXT_MAIN[1], COLOR_TEXT_MAIN[2]);
  textSize(14);
  textAlign(LEFT, CENTER);
  text(`나의 정신력 (HP)   ${playerHP} / ${playerMaxHP}`, 45, hpBarY - 15); 
  
  fill(COLOR_BAR_BG);
  rect(45, hpBarY, hpBarWidth, hpBarHeight, 3);
  fill(COLOR_PLAYER_HP[0], COLOR_PLAYER_HP[1], COLOR_PLAYER_HP[2]);
  rect(45, hpBarY, map(playerHP, 0, playerMaxHP, 0, hpBarWidth), hpBarHeight, 3);

  let bName = getBossName();
  fill(COLOR_TEXT_MAIN[0], COLOR_TEXT_MAIN[1], COLOR_TEXT_MAIN[2]);
  textAlign(RIGHT, CENTER);
  text(`${bName}   ${bossHP} / ${bossMaxHP}`, width - 45, hpBarY - 15);
  
  fill(COLOR_BAR_BG);
  rect(width - 45 - hpBarWidth, hpBarY, hpBarWidth, hpBarHeight, 3);
  fill(COLOR_BOSS_HP[0], COLOR_BOSS_HP[1], COLOR_BOSS_HP[2]);
  rect(width - 45 - hpBarWidth, hpBarY, map(bossHP, 0, bossMaxHP, 0, hpBarWidth), hpBarHeight, 3);

  fill(COLOR_BG_PANEL[0], COLOR_BG_PANEL[1], COLOR_BG_PANEL[2], COLOR_BG_PANEL[3]);
  rect(0, height - panelHeight, width, panelHeight);

  stroke(COLOR_SKILL_COOL[0], COLOR_SKILL_COOL[1], COLOR_SKILL_COOL[2], 50);
  strokeWeight(1);
  line(0, height - panelHeight, width, height - panelHeight);
  noStroke();

  textSize(15); 
  let skillTextY = height - 90; 
  
  let bonusTxt = playerBonusDamage > 0 ? ` (+${playerBonusDamage}!)` : '';
  let attackCooldownTxt = coolAttack > 0 ? `[${coolAttack.toFixed(1)}s]` : '';
  if (coolAttack > 0) fill(COLOR_SKILL_COOL); else fill(COLOR_SKILL_READY);
  text(`[매듭끊기] ${attackCooldownTxt}${bonusTxt}`, width * 0.20, skillTextY);

  let healName = bossStage >= 2 ? "심호흡" : "자기연민";
  let healCooldownTxt = coolHeal > 0 ? `[${coolHeal.toFixed(1)}s]` : '';
  if (coolHeal > 0) fill(COLOR_SKILL_COOL); else fill(COLOR_SKILL_READY);
  text(`[${healName}] ${healCooldownTxt}`, width * 0.43, skillTextY);

  let defName = bossStage === 3 ? "선긋기" : "감정의마비";
  let defCooldownTxt = coolDefense > 0 ? `[${coolDefense.toFixed(1)}s]` : '';
  if (coolDefense > 0) fill(COLOR_SKILL_COOL); else fill(COLOR_SKILL_READY);
  text(`[${defName}] ${defCooldownTxt}`, width * 0.65, skillTextY);

  if (playerState === "LETHARGY") fill(160, 160, 240);
  else if (playerState === "NUMB") fill(180, 180, 180);
  else fill(COLOR_HIGHLIGHT);
  text(`상태: [${playerState}]`, width * 0.84, skillTextY);

  let inputWidth = 460; 
  let inputHeight = 32;
  let inputY = height - 45;
  
  fill(COLOR_BAR_BG[0], COLOR_BAR_BG[1], COLOR_BAR_BG[2], 230);
  stroke(COLOR_SKILL_COOL[0], COLOR_SKILL_COOL[1], COLOR_SKILL_COOL[2], 80);
  rect(width / 2 - inputWidth / 2, inputY, inputWidth, inputHeight, 3);
  noStroke();
  
  fill(255);
  textSize(14); 
  let cursorStr = (frameCount % 30 < 15) ? "▊" : ""; 
  textAlign(CENTER, CENTER);
  text(inputBuffer + cursorStr, width / 2, inputY + inputHeight / 2);
  
  pop();
}

// =========================================================================
// ✨ 신규 및 리뉴얼 연출 오버레이 레이어 함수들
// =========================================================================
// 💡 [배틀룰 출력 강화] 전투 직전 연출 레이어에서 룰을 정상적으로 표시하도록 수정
function drawStageStartOverlay() {
  if (stageStartTimer > 0 && playerHP > 0) {
    push();
    if (typeof myFont !== 'undefined') textFont(myFont);
    textAlign(CENTER, CENTER);
    rectMode(CORNER);

    let alphaFade = map(stageStartTimer, 0, 0.8, 0, 245);
    fill(20, 15, 30, alphaFade); 
    rect(0, 0, width, height);

    let textAlpha = map(stageStartTimer, 0, 0.5, 0, 255);
    let stageBossName = getBossName();
    
    fill(COLOR_BAR_BG[0], COLOR_BAR_BG[1], COLOR_BAR_BG[2], textAlpha * 0.5);
    textSize(54);
    text(`STAGE ${bossStage}`, width / 2 + 2, height / 2 - 85 + 2);
    textSize(36);
    text(stageBossName, width / 2 + 2, height / 2 - 25 + 2);

    fill(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2], textAlpha);
    textStyle(BOLD);
    textSize(54);
    text(`STAGE ${bossStage}`, width / 2, height / 2 - 85);
    
    fill(COLOR_TEXT_MAIN[0], COLOR_TEXT_MAIN[1], COLOR_TEXT_MAIN[2], textAlpha);
    textSize(36);
    text(stageBossName, width / 2, height / 2 - 25);
    textStyle(NORMAL);

    stroke(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2], textAlpha * 0.4);
    strokeWeight(1);
    line(width / 2 - 220, height / 2 + 15, width / 2 + 220, height / 2 + 15);
    noStroke();

    // 🛡️ [핵심 보완] battlerule 가시성 증폭 배정
    fill(COLOR_SKILL_READY[0], COLOR_SKILL_READY[1], COLOR_SKILL_READY[2], textAlpha);
    textSize(16);
    textStyle(BOLD);
    text("⚔️ [ BATTLE RULE ] ⚔️", width / 2, height / 2 + 45);
    
    textStyle(NORMAL);
    fill(COLOR_TEXT_MAIN[0], COLOR_TEXT_MAIN[1], COLOR_TEXT_MAIN[2], textAlpha);
    textSize(14);
    text("하단의 보라색 텍스트 박스에 주문(스킬 이름)을 정확히 입력한 뒤,", width / 2, height / 2 + 75);
    
    fill(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2], textAlpha);
    textStyle(BOLD);
    text("[ ENTER ] 키를 누르면 주문이 즉시 발동됩니다.", width / 2, height / 2 + 100);
    
    textStyle(NORMAL);
    fill(COLOR_SKILL_COOL[0], COLOR_SKILL_COOL[1], COLOR_SKILL_COOL[2], textAlpha);
    textSize(13);
    text("팁: 단축키 [ B ] 를 누르면 언제든 스킬북(주문서 확인)을 일시정지하고 볼 수 있습니다.", width / 2, height / 2 + 135);

    pop();
  }
}

function drawBossDeathOverlay() {
  if (bossState === "DEAD") {
    push();
    if (typeof myFont !== 'undefined') textFont(myFont);
    textAlign(CENTER, CENTER);
    rectMode(CORNER);
    
    fill(15, 10, 25, 245); 
    rect(0, 0, width, height);
    
    let textStaticAlpha = 255;
    
    fill(COLOR_BAR_BG[0], COLOR_BAR_BG[1], COLOR_BAR_BG[2], 150);
    textSize(46);
    textStyle(BOLD);
    text("내면의 트라우마를 극복했습니다.", width / 2 + 3, height / 2 - 90 + 3);
    
    fill(COLOR_TEXT_MAIN[0], COLOR_TEXT_MAIN[1], COLOR_TEXT_MAIN[2], textStaticAlpha);
    text("내면의 트라우마를 극복했습니다.", width / 2, height / 2 - 90);
    textStyle(NORMAL);

    stroke(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2], 100);
    strokeWeight(1);
    line(width / 2 - 260, height / 2 - 45, width / 2 + 260, height / 2 - 45);
    noStroke();

    if (victoryStep === 0) {
      fill(255);
      textSize(24);
      text("내면의 괴물이 흔적도 없이 사라졌습니다.", width / 2, height / 2 + 15);
      
      fill(COLOR_SKILL_READY[0], COLOR_SKILL_READY[1], COLOR_SKILL_READY[2]);
      textSize(16);
      text(`전투 기록 : "${getBossName()}"의 굴레를 파괴함`, width / 2, height / 2 + 65);
    } 
    else if (victoryStep === 1) {
      fill(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2]); 
      textSize(32);
      textStyle(BOLD);
      if (bossStage === 1) text("감정의 응어리 100개 획득!", width / 2, height / 2 + 15);
      else if (bossStage === 2) text("감정의 응어리 300개 획득!", width / 2, height / 2 + 15);
      else text("내면의 순수한 평화 조각 획득!", width / 2, height / 2 + 15);
      
      textStyle(NORMAL);
      fill(200);
      textSize(16);
      text("응어리진 감정을 정화하여 내면의 단단한 씨앗으로 교환했습니다.", width / 2, height / 2 + 65);
    } 
    else if (victoryStep === 2) {
      fill(COLOR_PLAYER_HP[0], COLOR_PLAYER_HP[1], COLOR_PLAYER_HP[2]); 
      textSize(28);
      textStyle(BOLD);
      if (bossStage === 1) text("새로운 스킬 [심호흡] 각성 완료!", width / 2, height / 2 + 15);
      else if (bossStage === 2) text("새로운 스킬 [선긋기] 각성 완료!", width / 2, height / 2 + 15);
      else text("모든 고통을 극복하고 완벽한 각성에 도달했습니다.", width / 2, height / 2 + 15);
      
      textStyle(NORMAL);
      fill(200);
      textSize(16);
      if (bossStage === 1) text("이제 무기력 상태를 스스로 치료하고 더 높은 생명력을 채울 수 있습니다.", width / 2, height / 2 + 65);
      else if (bossStage === 2) text("상대의 무모한 돌진을 완전히 차단하고 공격력을 비축할 수 있습니다.", width / 2, height / 2 + 65);
      else text("마음의 어둠을 걷어내고 평화로운 자아 상태를 굳건히 지켜냈습니다.", width / 2, height / 2 + 65);
    }
    
    let systemBlink = frameCount % 30 < 15 ? 255 : 120;
    fill(COLOR_TEXT_MAIN[0], COLOR_TEXT_MAIN[1], COLOR_TEXT_MAIN[2], systemBlink);
    textSize(14);
    
    if (victoryStep < 2) {
      text("[ 마우스 클릭 ] 또는 [ ENTER ] 키를 입력하여 다음 보상 확인", width / 2, height / 2 + 140);
    } else {
      fill(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2], systemBlink);
      if (bossStage < 3) {
        text("[ 클릭 ] 혹은 [ ENTER ] 입력 시 필드로 돌아갑니다. 다음 몬스터 격돌 시 다음 STAGE가 시작됩니다.", width / 2, height / 2 + 140);
      } else {
        text("축하합니다! 모든 트라우마를 극복했습니다. 필드로 복귀합니다.", width / 2, height / 2 + 140);
      }
    }
    pop();
  }
}

function drawGameOverOverlay() {
  if (playerHP <= 0) {
    push();
    if (typeof myFont !== 'undefined') textFont(myFont);
    textAlign(CENTER, CENTER);
    rectMode(CORNER);

    fill(15, 5, 20, 240);
    rect(0, 0, width, height);

    fill(75, 55, 95);
    textSize(50);
    text("내면의 트라우마에 잠식당했습니다.", width / 2 + 3, height / 2 - 35 + 3);

    fill(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2]);
    textStyle(BOLD);
    textSize(50);
    text("내면의 트라우마에 잠식당했습니다.", width / 2, height / 2 - 35);
    textStyle(NORMAL);

    fill(COLOR_TEXT_MAIN[0], COLOR_TEXT_MAIN[1], COLOR_TEXT_MAIN[2]);
    textSize(18);
    text("정신이 완전히 무너져 내렸습니다.", width / 2, height / 2 + 35);

    let blink = frameCount % 40 < 20 ? 255 : 100;
    fill(255, 255, 255, blink);
    textSize(15);
    text("새로운 마음으로 도전하려면 [ R ] 키를 누르십시오.", width / 2, height / 2 + 100);

    pop();
  }
}

function skipToBossStage(stageNum, maxHP, logMessage) {
  bossStage = stageNum;
  bossMaxHP = maxHP;
  bossHP = bossMaxHP;
  bossState = "CASTING";
  bossStateTimer = 0;
  playerBonusDamage = 0;
  victoryStep = 0; 
  screenTransitionCool = 20;
  
  playerState = "NORMAL";
  if (playerHP <= 0) playerHP = playerMaxHP; 
  
  if (hiddenInput) hiddenInput.value("");
  inputBuffer = "";
  battleLog = logMessage;
  stageStartTimer = 3.0; 
  
  setNextBossPattern();
}