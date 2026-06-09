// login.js
let authState = "LOGIN"; // LOGIN, REGISTER, SUCCESS
let idInput, pwInput, loginBtn, goToRegisterBtn, registerBtn, cancelBtn;

function initAuthUI() {
  textFont(myFont);
  idInput = createInput('');
  idInput.placeholder = "아이디";
  idInput.size(160, 25);
  
  pwInput = createInput('', 'password');
  pwInput.placeholder = "비밀번호";
  pwInput.size(160, 25);

  loginBtn = createButton('로그인');
  loginBtn.mousePressed(handleLogin);

  goToRegisterBtn = createButton('회원가입');
  goToRegisterBtn.mousePressed(() => switchAuthScreen("REGISTER"));

  registerBtn = createButton('가입 완료');
  registerBtn.mousePressed(handleRegister);

  cancelBtn = createButton('취소');
  cancelBtn.mousePressed(() => {
    switchAuthScreen("LOGIN");
  });

  hideAllAuthDOM();
  updateUIPositions();
}

function hideAllAuthDOM() {
  if (idInput) idInput.hide();
  if (pwInput) pwInput.hide();
  if (loginBtn) loginBtn.hide();
  if (goToRegisterBtn) goToRegisterBtn.hide();
  if (registerBtn) registerBtn.hide();
  if (cancelBtn) cancelBtn.hide();
}

function updateUIPositions() {
  if (authState === "SUCCESS" || !idInput) return;

  let centerX = width / 2;
  let centerY = height / 2;

  idInput.position(centerX - 85, centerY + 10);
  pwInput.position(centerX - 85, centerY + 50);

  if (authState === "LOGIN") {
    if (loginBtn) { loginBtn.position(centerX - 85, centerY + 100); loginBtn.size(80, 30); }
    if (goToRegisterBtn) { goToRegisterBtn.position(centerX + 5, centerY + 100); goToRegisterBtn.size(80, 30); }
  } else if (authState === "REGISTER") {
    if (registerBtn) { registerBtn.position(centerX - 85, centerY + 100); registerBtn.size(80, 30); }
    if (cancelBtn) { cancelBtn.position(centerX + 5, centerY + 100); cancelBtn.size(80, 30); }
  }
}

function switchAuthScreen(state) {
  authState = state;
  if (idInput) idInput.value('');
  if (pwInput) pwInput.value('');

  hideAllAuthDOM();

  if (state === "LOGIN") {
    if (idInput) idInput.show(); 
    if (pwInput) pwInput.show();
    if (loginBtn) loginBtn.show(); 
    if (goToRegisterBtn) goToRegisterBtn.show();
  } else if (state === "REGISTER") {
    if (idInput) idInput.show(); 
    if (pwInput) pwInput.show();
    if (registerBtn) registerBtn.show(); 
    if (cancelBtn) cancelBtn.show();
  }
  updateUIPositions();
}

function handleRegister() {
  let id = idInput.value().trim();
  let pw = pwInput.value().trim();

  if (!id || !pw) {
    alert("아이디와 비밀번호를 모두 입력해주세요.");
    return;
  }

  if (localStorage.getItem(id) !== null) {
    alert("이미 존재하는 아이디입니다.");
  } else {
    localStorage.setItem(id, pw);
    alert("회원가입 성공! 로그인해주세요.");
    switchAuthScreen("LOGIN");
  }
}

function handleLogin() {
  let id = idInput.value().trim();
  let pw = pwInput.value().trim();
  let savedPw = localStorage.getItem(id);

  if (savedPw === null) {
    alert("존재하지 않는 아이디입니다.");
  } else if (savedPw === pw) {
    alert("로그인에 성공했습니다!");
    removeAuthUI(); 
    gameMode = "PLAY_READY"; // 타이틀 화면 단계를 성공 화면으로 스위칭
  } else {
    alert("비밀번호가 일치하지 않습니다.");
  }
}

function removeAuthUI() {
  authState = "SUCCESS";
  if (idInput) idInput.remove();
  if (pwInput) pwInput.remove();
  if (loginBtn) loginBtn.remove();
  if (goToRegisterBtn) goToRegisterBtn.remove();
  if (registerBtn) registerBtn.remove();
  if (cancelBtn) cancelBtn.remove();
}

function drawAuthScreen() {
  textFont(myFont);
  background(30); 
  textAlign(CENTER, CENTER);
  noStroke();
  
  if (authState === "LOGIN") {
    fill(180, 140, 180); 
    textSize(40);
    text("Lost nap", width / 2, height / 2 - 120);
    
    fill(255); 
    textSize(20);
    text("로그인", width / 2, height / 2 - 60);
    
  } else if (authState === "REGISTER") {
    fill(180, 140, 180);
    textSize(40);
    text("Lost nap", width / 2, height / 2 - 120);
    
    fill(255);
    textSize(20);
    text("회원가입", width / 2, height / 2 - 60);
  }
}