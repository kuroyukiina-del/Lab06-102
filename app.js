const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const mouseTarget = document.querySelector('#mouse-target');

const catMotion = document.querySelector('#cat-motion');
const powerRing = document.querySelector('#power-ring');

const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const mouseStatus = document.querySelector('#mouse-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');

const state = { 
  catSeen: false, 
  itemSeen: false, 
  mouseSeen: false 
};

let powered = false;
let chasingMouse = false;

// ฟังก์ชันแมวได้พลังเมื่อเจอไอเท็ม
function shouldPowerCat() {
  return state.catSeen && state.itemSeen;
}

// ฟังก์ชันแมวตื่นเต้นเมื่อเจอหนู
function shouldChaseMouse() {
  return state.catSeen && state.mouseSeen;
}

function render() {
  const nextPowered = demoMode ? (state.catSeen && state.itemSeen) : shouldPowerCat();
  const nextChasing = state.catSeen && state.mouseSeen;

  // อัปเดตข้อความบน HUD
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  if (mouseStatus) {
    mouseStatus.textContent = state.mouseSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  }

  // 1. จัดการเรื่องพลังงาน (แมว + ไอเท็ม)
  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', powered);
    message.classList.toggle('powered', powered);

    if (powered) {
      // แมวลอยตัวขึ้นลงเมื่อมีพลัง
      catMotion.setAttribute('animation__power', {
        property: 'position', from: '0 0 0', to: '0 0.12 0',
        dur: 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      catMotion.removeAttribute('animation__power');
      if (!nextChasing) catMotion.setAttribute('position', '0 0 0');
    }
  }

  // 2. จัดการแอนิเมชันเมื่อเจอหนู (แมว + หนู)
  if (nextChasing !== chasingMouse) {
    chasingMouse = nextChasing;
    if (chasingMouse) {
      // แมวส่ายหาง/สั่นตัวตื่นเต้น หันซ้ายขวาอย่างรวดเร็ว
      catMotion.setAttribute('animation__mouse', {
        property: 'rotation', from: '0 -18 0', to: '0 18 0',
        dur: 150, dir: 'alternate', loop: true, easing: 'linear'
      });
      // ขยับตัวหยุกหยิก
      catMotion.setAttribute('animation__bounce', {
        property: 'position', from: '0 0 0', to: '0 0.04 0',
        dur: 180, dir: 'alternate', loop: true, easing: 'easeInOutQuad'
      });
    } else {
      catMotion.removeAttribute('animation__mouse');
      catMotion.removeAttribute('animation__bounce');
      catMotion.setAttribute('rotation', '0 0 0');
      if (!powered) catMotion.setAttribute('position', '0 0 0');
    }
  }

  // 3. แสดงข้อความสถานะตามสถานการณ์
  if (state.catSeen && state.itemSeen && state.mouseSeen) {
    message.innerHTML = '🌟 <span class="powered">ปาร์ตี้ครบแก๊ง!</span> แมวได้พลังแถมเจอหนูด้วย! 🐱✨🧀🐭';
  } else if (state.catSeen && state.mouseSeen) {
    message.innerHTML = '🐭 <b>แมวเจอหนูแล้ว!</b> แมวสั่นตัวตื่นเต้นเตรียมจับหนู! (ลองพาไอเท็มมาเติมพลัง)';
  } else if (powered) {
    message.textContent = '⚡ แมวได้พลังแล้ว! (ลองขยับการ์ดหนูเข้ามา)';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอไอเท็มหรือหนู · ขยับการ์ดไอเท็มหรือการ์ดหนูเข้ากล้อง';
  } else if (state.itemSeen && state.mouseSeen) {
    message.textContent = 'พบไอเท็มและหนู · รีบส่องการ์ดแมวเร็ว!';
  } else if (state.mouseSeen) {
    message.textContent = 'พบหนูน่ารัก 🐭 · ขยับการ์ดแมวเข้ามาเจอหนู';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็ม · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมว, ไอเท็ม หรือการ์ดหนู 🐭';
  }
}

function watchTarget(target, key) {
  if (!target) return;
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(mouseTarget, 'mouseSeen');

scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}