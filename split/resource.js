
// split/resource.js


// 사용할 변수들을 딱 한 번씩만 깔끔하게 선언
let titleImg;
let fieldBgImg;
let roomBgImg;
let chrImg;
let fieldMonster;
let fieldHouse;
let bgm;
let cN1, cN2, cN3; // North (뒤)
let cS1, cS2, cS3; // South (앞)
let cE1, cE2, cE3; // East (오른쪽)
let cW1, cW2, cW3; // West (왼쪽)
let endingImg;
let ruleImg; 
let battleRuleImg;

let myFont;

let inventoryBgImg, waterImg, grassImg, potionImg; 
let shopBgImg,cakeImg,emeraldImg;


// start_room.js에서 사용할 방향별 시트 변수들
let chrNorth, chrSouth, chrEast, chrWest;

//battle_resource.js에서 사용할 변수들
let B1_attacked, B1_dead, B1_nomalattack, B1_standing, B1_ultimate1, B1_ultimate2;
let FB_attacked, FB_Dead, FB_nomal_attack, FB_standing, FB_ultimate;
let mainchar_cut, mainchar_heal1, mainchar_heal2, mainchar_shield1, mainchar_shield2, mainchar_standing;
let MB_attacked, MB_Dead, MB_nomal_attack, MB_standing, MB_ultimate;
let battle_back;

let B2_attacked, B2_attack, B2_standing, B2_ultimate;
let B3_attacked, B3_attack, B3_standing, B3_ultimate;

let lightImg; 


// 이미지를 로드하는 전역 함수
function loadGameResources() {
  
  myFont = loadFont('neodgm.ttf');

  fieldBgImg = loadImage('image/field_background.png');
  roomBgImg = loadImage('image/room_background.png');
  
  fieldMonster = loadImage('image/fieldmonster.png');
  fieldHouse = loadImage('image/fieldhouse.png');
  bgm = loadSound('sound/Sunken_Playground.mp3');

  endingImg = loadImage('image/ending_credit.png');

  // 1. North (뒷모습 - 위로)
  cN1 = loadImage('image/chr/chrNorth1.png');
  cN2 = loadImage('image/chr/chrNorth2.png'); // 차렷
  cN3 = loadImage('image/chr/chrNorth3.png');

  // 2. South (앞모습 - 아래로)
  cS1 = loadImage('image/chr/chrSouth1.png');
  cS2 = loadImage('image/chr/chrSouth2.png'); // 차렷
  cS3 = loadImage('image/chr/chrSouth3.png');

  // 3. East (오른쪽)
  cE1 = loadImage('image/chr/chrEast1.png');
  cE2 = loadImage('image/chr/chrEast2.png'); // 차렷
  cE3 = loadImage('image/chr/chrEast3.png');

  // 4. West (왼쪽) - 새로 주신 파일 정밀 매칭
  cW1 = loadImage('image/chr/chrWest1.png');
  cW2 = loadImage('image/chr/chrWest2.png'); // 차렷
  cW3 = loadImage('image/chr/chrWest3.png');

  inventoryBgImg = loadImage('image/inventory_background.png'); 
  waterImg = loadImage('image/item_water.png');
  grassImg = loadImage('image/item_grass.png');
  potionImg = loadImage('image/item_grass+water.png'); 


  titleImg = loadImage('image/title_page.png'); 
  ruleImg = loadImage('image/game_rule.png');
  battle_rule = loadImage('image/battle_rule.png');

  shopBgImg = loadImage('image/shop_background.png');
  cakeImg = loadImage('image/item_cake.png');
  emeraldImg = loadImage('image/item_emerald.png');

  //battle_resource.js에서 사용할 캐릭터 시트 변수들
  B1_attacked = loadImage('assets/B1_attacked.png');
  B1_dead = loadImage('assets/B1_dead.png');
  B1_nomalattack = loadImage('assets/B1_nomalattack.png');
  B1_standing = loadImage('assets/B1_standing.png');
  B1_ultimate1 = loadImage('assets/B1_ultimate1.png');
  B1_ultimate2 = loadImage('assets/B1_ultimate2.png');

  FB_attacked = loadImage('assets/FB_attacked.png');
  FB_Dead = loadImage('assets/FB_Dead.png');
  FB_nomal_attack = loadImage('assets/FB_nomal_attack.png');
  FB_standing = loadImage('assets/FB_standing.png');
  FB_ultimate = loadImage('assets/FB_ultimate.png');

  mainchar_cut = loadImage('assets/mainchar_cut.png');
  mainchar_heal1 = loadImage('assets/mainchar_heal1.png');
  mainchar_heal2 = loadImage('assets/mainchar_heal2.png');
  mainchar_shield1 = loadImage('assets/mainchar_shield1.png');
  mainchar_shield2 = loadImage('assets/mainchar_shield2.png');
  mainchar_standing = loadImage('assets/mainchar_standing.png');

  MB_attacked = loadImage('assets/MB_attacked.png');
  MB_Dead = loadImage('assets/MB_Dead.png');
  MB_nomal_attack = loadImage('assets/MB_nomal_attack.png');
  MB_standing = loadImage('assets/MB_standing.png');
  MB_ultimate = loadImage('assets/MB_ultimate.png');

  B2_attacked = loadImage('assets/B2_attacked.png');
  B2_attack = loadImage('assets/B2_attack.png');
  B2_standing = loadImage('assets/B2_standing.png');
  B2_ultimate = loadImage('assets/B2_ultimate.png');

  B3_attacked = loadImage('assets/B3_attacked.png');
  B3_attack = loadImage('assets/B3_attack.png');
  B3_standing = loadImage('assets/B3_standing.png');
  B3_ultimate = loadImage('assets/B3_ultimate.png');

  battle_back = loadImage('assets/battleback.png');
lightImg = loadImage('image/light.png');
battleRuleImg = loadImage('image/battle_rule.png');
}