// =========================================================================
// 내면의 고통 극복 지침서 (스킬북) 모듈 - 게임 분위기 커스텀 버전
// =========================================================================

// 스킬북 열림/닫힘 상태를 제어하는 전역 변수
let showSkillBook = false; 

/**
 * 스킬북 오버레이를 화면에 렌더링하는 메인 함수
 * (battle.js의 draw() 함수 하단에서 호출)
 */
function drawSkillBookOverlay() {
  if (!showSkillBook) return;

  push();
  // 메인 폰트가 로드되어 있다면 적용
  if (typeof myFont !== 'undefined') textFont(myFont);
  
  rectMode(CENTER);
  textAlign(LEFT, TOP);
  noStroke();

  // 1. 배경: 게임 스크린샷 톤에 맞춘 깊은 보라색(Deep Purple) 반투명 암전 레이어
  fill(24, 20, 36, 240); 
  rect(width / 2, height / 2, width * 0.85, height * 0.8, 12); // 모서리 부드럽게

  // 2. 테두리: 게임 내 가시덩굴과 어우러지는 네온 퍼플/라벤더 라인 효과
  stroke(163, 133, 212, 180); 
  strokeWeight(3);
  noFill();
  rect(width / 2, height / 2, width * 0.85, height * 0.8, 12);
  
  // 안쪽 은은한 광원 효과용 얇은 테두리 복선
  stroke(218, 194, 255, 60);
  strokeWeight(1);
  rect(width / 2, height / 2, width * 0.84, height * 0.78, 10);
  noStroke();

  // 3. 타이틀 영역 설정
  let startX = width * 0.1;
  let startY = height * 0.15;
  
  // 타이틀 색상: 신비로운 라벤더 핑크
  fill(230, 190, 255);
  textSize(26);
  textStyle(BOLD);
  text("내면의 고통 극복 지침서 (SKILL BOOK)", startX, startY);
  
  textSize(13);
  fill(175, 165, 190); // 차분한 톤다운 라벤더 그레이
  textStyle(NORMAL);
  text("텍스트 창에 스킬 이름을 정확히 입력한 후 [ENTER]를 누르세요.", startX, startY + 35);
  
  // 상단 은은한 구분선
  stroke(163, 133, 212, 60);
  line(startX, startY + 60, width * 0.9, startY + 60);
  noStroke();

  // 4. 스킬 상세 정보 출력 (3열 그리드 배치 계산)
  let colWidth = width * 0.24;
  let contentY = startY + 80;
  let spacing = width * 0.02; // 카드 사이의 간격

  // 🗡️ [제 1장: 공격] 매듭끊기 (공통)
  _renderSkillCard(
    startX, contentY, colWidth, 
    "매듭끊기", "매듭끊기", "공통 스킬", "2.0초",
    "트라우마의 고리를 끊어내 괴물에게 [기본 50]의 정신적 타격을 입힙니다.\n\n" +
    "[무기력] 상태일 때 시전 시 고리가 느슨해져 공격력이 50% 반감됩니다.\n" +
    "[선긋기] 방어 성공 직후 시전 시 [보너스 데미지 +30]이 추가됩니다."
  );

  // 🟢 [제 2장: 회복] 자기연민 -> 심호흡 (스테이지별 가변)
  if (bossStage === 1) {
    _renderSkillCard(
      startX + colWidth + spacing, contentY, colWidth, 
      "자기연민", "자기연민", "STAGE 1 전용", "6.0초",
      "스스로를 위로하여 정신력(HP)을 [50 회복]합니다.\n\n" +
      "위로의 대가로 시전 후 즉시 마음에 힘이 빠져 [LETHARGY(무기력)] 상태에 빠지게 됩니다.\n" +
      "다음 스테이지로 진입하면 더 단단한 각성 스킬로 진화합니다."
    );
  } else {
    _renderSkillCard(
      startX + colWidth + spacing, contentY, colWidth, 
      "심호흡", "심호흡", `STAGE ${bossStage} (각성)`, "6.0초",
      "심호흡을 통해 무기력을 떨쳐내며 정신력(HP)을 [100 회복]합니다.\n\n" +
      "이전에 걸려있던 부정적인 [무기력] 상태를 즉시 파쇄하고 정상(NORMAL) 상태를 회복합니다."
    );
  }

  // 🔵 [제 3장: 방어] 감정의마비 -> 선긋기 (스테이지별 가변)
  if (bossStage < 3) {
    _renderSkillCard(
      startX + (colWidth * 2) + (spacing * 2), contentY, colWidth, 
      "감정의마비", "감정의마비", "STAGE 1~2 전용", "9.0초",
      "마음을 순간적으로 무디게 만들어 다가오는 괴물의 격돌을 완벽히 흡수합니다.\n\n" +
      "타이밍 중요: 보스의 공격 캐스팅 잔여 시간이 [0.8초 이하]일 때 타이밍에 맞춰 입력해야 방어가 성립됩니다."
    );
  } else {
    _renderSkillCard(
      startX + (colWidth * 2) + (spacing * 2), contentY, colWidth, 
      "선긋기", "선긋기", "STAGE 3 (최종 각성)", "9.0초",
      "타인과 고통으로부터 단호하게 선을 그어 다가오는 격돌을 차단합니다.\n\n" +
      "타이밍 중요: 캐스팅 잔여 시간 [0.8초 이하]에 성공 시 일반 공격을 완벽 차단하며, 다음 [매듭끊기]의 공격력을 [+30] 증가시킵니다.(궁극기는 피해 최소화)"
    );
  }

  // 5. 하단 닫기 안내 문자 (은은한 점멸 효과)
  textAlign(CENTER, CENTER);
  let blink = frameCount % 40 < 20 ? 200 : 100; // 조금 더 부드러운 점멸로 수정
  fill(190, 175, 210, blink); 
  textSize(14);
  text("[ B ] 또는 [ TAB ] 키를 누르면 스킬북을 닫고 전투로 복귀합니다.", width / 2, height * 0.85);
  
  pop();
}

/**
 * 스킬 상자(카드)를 개별 렌더링하는 내부 보조 함수 (_)
 */
function _renderSkillCard(x, y, w, title, command, type, cool, desc) {
  push();
  rectMode(CORNER);
  
  // 카드 배경 상자: 메인 화면의 방/필드 색감과 매칭되는 다크 라벤더 브라운/그레이 톤
  fill(36, 30, 48); 
  stroke(163, 133, 212, 40); // 아주 미세한 보라색 테두리
  rect(x, y, w, height * 0.55, 8);
  
  // 타이틀 텍스트: 따뜻한 파스텔 옐로우/베이지로 가시성 확보
  noStroke();
  fill(255, 235, 180);
  textSize(17);
  textStyle(BOLD);
  text(title, x + 15, y + 20);
  
  // 명령어 안내 뱃지: 입력어 강조를 위한 어두운 인디고 퍼플 배경
  fill(48, 40, 65);
  rect(x + 15, y + 50, w - 30, 32, 6);
  
  fill(160, 255, 180); // 형광 느낌을 뺀 산뜻한 민트/연두색으로 가독성 UP
  textSize(13);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  text(`입력어: ${command}`, x + w / 2, y + 66);
  
  // 데이터 스펙 라인
  textAlign(LEFT, TOP);
  textStyle(NORMAL);
  fill(190, 180, 205); // 라벤더 그레이
  textSize(12);
  text(`• 분류: ${type}`, x + 15, y + 95);
  text(`• 쿨타임: ${cool}`, x + 15, y + 115);
  
  // 카드 내 은은한 구분선
  stroke(163, 133, 212, 30);
  line(x + 15, y + 140, x + w - 15, y + 140);
  noStroke();
  
  // 스킬 설명 본문 (영역 제한 처리, 폰트 색상을 밝은 연보라/화이트 계열로)
  fill(235, 230, 240);
  textSize(12);
  textLeading(19);
  text(desc, x + 15, y + 155, w - 30, height * 0.3);
  
  pop();
}