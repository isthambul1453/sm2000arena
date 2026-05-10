import * as pc from 'playcanvas';
import './style.css';
import { getCharacterAssetPath, getCharacterLabel } from './characters';

const MENU_ENABLED = 1;
const isMenuEnabled = Boolean(MENU_ENABLED);
const isPreviewGameEnabled = true;
const DEFAULT_PREVIEW_CHARACTER = {
  group: 'heroes',
  id: 'spiderman',
};

const appRoot = document.querySelector('#app');
appRoot.innerHTML = `
  <div class="game-shell">
    <canvas id="game-canvas"></canvas>
    <div class="splash-overlay" id="splash-overlay" tabindex="0">
      <div class="splash-content">
        <div class="splash-art" aria-label="Spider-Man press start ekran gorseli"></div>
      </div>
    </div>
    <div class="menu-overlay hidden" id="menu-overlay">
      <div class="menu-card">
        <h2>SM 2000 MULTIPLAYER</h2>
        <div class="menu-buttons">
          <button id="menu-start">Matchmaker</button>
          <button id="menu-shop">Game Shop</button>
          <button id="menu-settings">Settings</button>
          <button id="menu-exit">Exit</button>
        </div>

        <div class="menu-panel hidden" id="shop-panel">
          <h3>Game Shop</h3>
          <p>Karakterleri characters klasorunden merkezi olarak yukleyebilirsin.</p>
          <button id="load-spiderman-default">characters/heroes/spiderman/spiderman.glb yukle</button>
          <label class="file-label">OBJ dosyasi sec</label>
          <input type="file" id="obj-file" accept=".obj" />
          <label class="file-label">MTL dosyasi sec (opsiyonel)</label>
          <input type="file" id="mtl-file" accept=".mtl" />
          <button id="load-spiderman-local">Lokal modeli yukle</button>
          <p class="panel-note" id="model-note">Not: MTL secimi su an sadece bilgilendirme amaclidir.</p>
        </div>

        <div class="menu-panel hidden" id="settings-panel">
          <h3>Settings</h3>
          <label for="speed-range">Oyuncu hizi</label>
          <input type="range" id="speed-range" min="4" max="12" value="7" />
          <p id="speed-value">Hiz: 7</p>
        </div>
      </div>
    </div>
    <div class="hud">
      <h1>Neon Dash Arena</h1>
      <p>Hareket: Yon tuslari veya WASD</p>
      <div class="stats">
        <span id="score">Skor: 0</span>
        <span id="time">Sure: 60</span>
      </div>
      <p id="status">Mavi oyuncuyu hareket ettir, altin orb'lari topla.</p>
      <p id="preview-test">Preview testi: kapali</p>
      <button id="restart">Yeniden Baslat</button>
    </div>
  </div>
`;

const canvas = document.getElementById('game-canvas');
const scoreLabel = document.getElementById('score');
const timeLabel = document.getElementById('time');
const statusLabel = document.getElementById('status');
const previewTestLabel = document.getElementById('preview-test');
const restartButton = document.getElementById('restart');
const hud = document.querySelector('.hud');

const splashOverlay = document.getElementById('splash-overlay');

const menuOverlay = document.getElementById('menu-overlay');
const startButton = document.getElementById('menu-start');
const shopButton = document.getElementById('menu-shop');
const settingsButton = document.getElementById('menu-settings');
const exitButton = document.getElementById('menu-exit');

const shopPanel = document.getElementById('shop-panel');
const settingsPanel = document.getElementById('settings-panel');

const loadSpiderDefaultButton = document.getElementById('load-spiderman-default');
const loadSpiderLocalButton = document.getElementById('load-spiderman-local');
const objFileInput = document.getElementById('obj-file');
const mtlFileInput = document.getElementById('mtl-file');
const modelNote = document.getElementById('model-note');

const speedRange = document.getElementById('speed-range');
const speedValue = document.getElementById('speed-value');

const defaultPreviewCharacterUrl = getCharacterAssetPath(
  DEFAULT_PREVIEW_CHARACTER.group,
  DEFAULT_PREVIEW_CHARACTER.id,
);
const defaultPreviewCharacterLabel = getCharacterLabel(
  DEFAULT_PREVIEW_CHARACTER.group,
  DEFAULT_PREVIEW_CHARACTER.id,
);

const app = new pc.Application(canvas, {
  keyboard: new pc.Keyboard(window),
  mouse: new pc.Mouse(canvas),
  touch: new pc.TouchDevice(canvas),
});

app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
app.start();

const world = {
  width: 18,
  height: 10,
};

const camera = new pc.Entity('camera');
camera.addComponent('camera', {
  clearColor: new pc.Color(0.02, 0.04, 0.08),
  projection: pc.PROJECTION_ORTHOGRAPHIC,
  orthoHeight: world.height,
});
camera.setPosition(0, 0, 25);
app.root.addChild(camera);

const light = new pc.Entity('light');
light.addComponent('light', {
  type: 'directional',
  color: new pc.Color(0.7, 0.9, 1),
  intensity: 1.1,
});
light.setEulerAngles(45, 35, 0);
app.root.addChild(light);

const arena = new pc.Entity('arena');
arena.addComponent('render', {
  type: 'box',
});
arena.setLocalScale(world.width * 2 + 1, world.height * 2 + 1, 0.1);
arena.setPosition(0, 0, -0.2);
arena.render.material.diffuse = new pc.Color(0.06, 0.11, 0.2);
arena.render.material.emissive = new pc.Color(0.02, 0.06, 0.12);
arena.render.material.update();
app.root.addChild(arena);

const player = new pc.Entity('player');
player.addComponent('render', { type: 'box' });
player.setLocalScale(1, 1, 0.8);
player.render.material.diffuse = new pc.Color(0.25, 0.88, 1);
player.render.material.emissive = new pc.Color(0.08, 0.24, 0.3);
player.render.material.update();
app.root.addChild(player);

function createOrb(color) {
  const orb = new pc.Entity('orb');
  orb.addComponent('render', { type: 'sphere' });
  orb.setLocalScale(0.7, 0.7, 0.4);
  orb.render.material.diffuse = color;
  orb.render.material.emissive = new pc.Color(color.r * 0.35, color.g * 0.35, color.b * 0.35);
  orb.render.material.update();
  app.root.addChild(orb);
  return orb;
}

const collectible = createOrb(new pc.Color(1, 0.82, 0.18));

const enemies = [
  { entity: createOrb(new pc.Color(1, 0.2, 0.38)), velocity: new pc.Vec2(4.2, 0) },
  { entity: createOrb(new pc.Color(1, 0.38, 0.2)), velocity: new pc.Vec2(-3.8, 0) },
  { entity: createOrb(new pc.Color(0.92, 0.22, 1)), velocity: new pc.Vec2(0, 3.3) },
];

const state = {
  score: 0,
  remainingTime: 60,
  running: false,
  playerSpeed: 7,
};

let playerModelEntity = null;

function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

function placeCollectible() {
  collectible.setPosition(
    randomRange(-world.width + 1.5, world.width - 1.5),
    randomRange(-world.height + 1.5, world.height - 1.5),
    0,
  );
}

function hidePanels() {
  shopPanel.classList.add('hidden');
  settingsPanel.classList.add('hidden');
}

function openMenu() {
  if (!isMenuEnabled) {
    return;
  }
  state.running = false;
  hidePanels();
  menuOverlay.classList.remove('hidden');
  hud.classList.add('hidden');
}

function startGame() {
  if (isMenuEnabled) {
    menuOverlay.classList.add('hidden');
  }
  hud.classList.remove('hidden');
  resetGame();
}

function closeSplashAndContinue() {
  if (splashOverlay.classList.contains('hidden')) {
    return;
  }

  splashOverlay.classList.add('hidden');
  window.removeEventListener('keydown', onSplashKeyDown);

  if (isMenuEnabled) {
    openMenu();
    return;
  }

  startGame();
}

function onSplashKeyDown(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    closeSplashAndContinue();
  }
}

function setStatusMessage(text) {
  statusLabel.textContent = text;
}

function setModelNote(text) {
  modelNote.textContent = text;
}

function setPreviewMessage(text) {
  previewTestLabel.textContent = text;
}

async function requestMatchmakingSession() {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return {
    queue: 'spiderman-preview-queue',
    matchId: `MATCH-${Math.floor(Math.random() * 900000 + 100000)}`,
    status: 'ready',
  };
}

function isSpiderManVisible() {
  if (!playerModelEntity || !playerModelEntity.enabled) {
    return false;
  }

  if (playerModelEntity.model) {
    const meshInstances = playerModelEntity.model.meshInstances || [];
    return meshInstances.length > 0;
  }

  const renderComponents = playerModelEntity.findComponents('render');
  return renderComponents.length > 0;
}

function hasTextureOnEntity(entity) {
  const renderComponents = entity.findComponents('render');
  for (const renderComponent of renderComponents) {
    const meshInstances = renderComponent.meshInstances || [];
    for (const meshInstance of meshInstances) {
      if (meshInstance.material && meshInstance.material.diffuseMap) {
        return true;
      }
    }
  }
  return false;
}

function updateTextureStatus() {
  const hasTexture = playerModelEntity ? hasTextureOnEntity(playerModelEntity) : false;
  if (hasTexture) {
    setModelNote('Model ve texture basariyla yuklendi.');
    return;
  }
  setModelNote('Model yuklendi ancak texture algilanmadi.');
}

function attachModelToPlayer(modelAsset) {
  if (playerModelEntity) {
    playerModelEntity.destroy();
    playerModelEntity = null;
  }

  const modelEntity = new pc.Entity('spiderman-model');
  modelEntity.addComponent('model');
  modelEntity.model.asset = modelAsset;
  modelEntity.setLocalScale(0.08, 0.08, 0.08);
  modelEntity.setLocalPosition(0, -0.5, 0.55);
  player.addChild(modelEntity);
  playerModelEntity = modelEntity;

  player.render.enabled = false;
  setStatusMessage('Spider-Man modeli aktif. Oyuna hazirsin.');
  updateTextureStatus();
}

function attachContainerToPlayer(containerAsset) {
  if (playerModelEntity) {
    playerModelEntity.destroy();
    playerModelEntity = null;
  }

  const modelEntity = containerAsset.resource.instantiateRenderEntity();
  modelEntity.name = 'spiderman-model';
  modelEntity.setLocalScale(0.08, 0.08, 0.08);
  modelEntity.setLocalPosition(0, -0.5, 0.55);
  player.addChild(modelEntity);
  playerModelEntity = modelEntity;

  player.render.enabled = false;
  setStatusMessage('Spider-Man modeli aktif. Oyuna hazirsin.');
  updateTextureStatus();
}

function loadSpiderModelFromUrl(url, onDone) {
  setModelNote('Model yukleniyor...');
  const isGlb = url.toLowerCase().endsWith('.glb') || url.toLowerCase().endsWith('.gltf');
  const assetType = isGlb ? 'container' : 'model';

  return new Promise((resolve) => {
    app.assets.loadFromUrl(url, assetType, (err, loadedAsset) => {
      if (err) {
        setModelNote('Model yuklenemedi. Dosya yolunu kontrol et.');
        if (onDone) {
          onDone(false);
        }
        resolve(false);
        return;
      }

      if (assetType === 'container') {
        attachContainerToPlayer(loadedAsset);
      } else {
        attachModelToPlayer(loadedAsset);
      }

      if (!playerModelEntity || !hasTextureOnEntity(playerModelEntity)) {
        setModelNote('Model basariyla yuklendi.');
      }
      if (onDone) {
        onDone(true);
      }
      resolve(true);
    });
  });
}

async function runPreviewChecks() {
  setPreviewMessage('Preview testi: matchmaking API cagriliyor...');

  try {
    const session = await requestMatchmakingSession();
    setPreviewMessage(`Preview testi: API baglandi (${session.matchId}), model yukleniyor...`);

    if (!defaultPreviewCharacterUrl) {
      setPreviewMessage(`Preview testi: karakter bulunamadi (${DEFAULT_PREVIEW_CHARACTER.group}/${DEFAULT_PREVIEW_CHARACTER.id})`);
      setStatusMessage('Preview karakteri catalog icinde tanimli degil.');
      return;
    }

    const loaded = await loadSpiderModelFromUrl(defaultPreviewCharacterUrl);
    const visible = loaded && isSpiderManVisible();

    if (visible) {
      setPreviewMessage(`Preview testi: API OK (${session.matchId}) | ${defaultPreviewCharacterLabel} gorunuyor: EVET`);
      setStatusMessage(`Preview modunda ${defaultPreviewCharacterLabel} modeli gorundu.`);
      return;
    }

    setPreviewMessage(`Preview testi: API OK (${session.matchId}) | ${defaultPreviewCharacterLabel} gorunuyor: HAYIR`);
    setStatusMessage('Preview modunda model yuklendi ama gorunurluk testini gecemedi.');
  } catch (error) {
    setPreviewMessage('Preview testi: API hatasi olustu.');
    setStatusMessage('Matchmaking API simule edilirken hata alindi.');
  }
}

function resetGame() {
  state.score = 0;
  state.remainingTime = 60;
  state.running = true;

  player.setPosition(0, 0, 0);
  enemies[0].entity.setPosition(-6, -5, 0);
  enemies[1].entity.setPosition(5, 4.5, 0);
  enemies[2].entity.setPosition(-2, 2, 0);
  placeCollectible();
  if (!playerModelEntity) {
    player.render.enabled = true;
  }
  setStatusMessage("Mavi oyuncuyu hareket ettir, altin orb'lari topla.");
  restartButton.textContent = 'Yeniden Baslat';
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function updateUi() {
  scoreLabel.textContent = `Skor: ${state.score}`;
  timeLabel.textContent = `Sure: ${Math.ceil(state.remainingTime)}`;
}

function endGame(message) {
  state.running = false;
  setStatusMessage(message);
  restartButton.textContent = 'Tekrar Oyna';
}

function exitToMenu() {
  if (!isMenuEnabled) {
    return;
  }
  state.running = false;
  setStatusMessage('Oyun durduruldu. Menuye donuldu.');
  openMenu();
}

restartButton.addEventListener('click', resetGame);
splashOverlay.addEventListener('click', closeSplashAndContinue);
window.addEventListener('keydown', onSplashKeyDown);

if (isMenuEnabled) {
  startButton.addEventListener('click', startGame);

  shopButton.addEventListener('click', () => {
    const hidden = shopPanel.classList.contains('hidden');
    hidePanels();
    if (hidden) {
      shopPanel.classList.remove('hidden');
    }
  });

  settingsButton.addEventListener('click', () => {
    const hidden = settingsPanel.classList.contains('hidden');
    hidePanels();
    if (hidden) {
      settingsPanel.classList.remove('hidden');
    }
  });

  exitButton.addEventListener('click', exitToMenu);
}

speedRange.addEventListener('input', (event) => {
  const value = Number(event.target.value);
  state.playerSpeed = value;
  speedValue.textContent = `Hiz: ${value}`;
});

loadSpiderDefaultButton.addEventListener('click', () => {
  if (!defaultPreviewCharacterUrl) {
    setModelNote(`Karakter bulunamadi: ${DEFAULT_PREVIEW_CHARACTER.group}/${DEFAULT_PREVIEW_CHARACTER.id}`);
    return;
  }
  loadSpiderModelFromUrl(defaultPreviewCharacterUrl);
});

loadSpiderLocalButton.addEventListener('click', () => {
  const objFile = objFileInput.files[0];
  const mtlFile = mtlFileInput.files[0];

  if (!objFile) {
    setModelNote('Lutfen once OBJ dosyasi sec.');
    return;
  }

  if (mtlFile) {
    setModelNote('MTL secildi. Bu surumde materyal otomatik uygulanmayabilir.');
  }

  const objectUrl = URL.createObjectURL(objFile);
  loadSpiderModelFromUrl(objectUrl, () => {
    URL.revokeObjectURL(objectUrl);
  });
});

resetGame();
updateUi();
state.running = false;
hud.classList.add('hidden');
menuOverlay.classList.add('hidden');
splashOverlay.focus();

if (isPreviewGameEnabled) {
  runPreviewChecks();
} else {
  setPreviewMessage('Preview testi: kapali');
}

app.on('update', (dt) => {
  collectible.rotateLocal(40 * dt, 80 * dt, 40 * dt);
  enemies.forEach((enemy) => enemy.entity.rotateLocal(55 * dt, 30 * dt, 75 * dt));

  if (!state.running) {
    updateUi();
    return;
  }

  state.remainingTime -= dt;
  if (state.remainingTime <= 0) {
    state.remainingTime = 0;
    endGame(`Suren bitti! Final skorun: ${state.score}`);
  }

  const horizontal =
    (app.keyboard.isPressed(pc.KEY_D) || app.keyboard.isPressed(pc.KEY_RIGHT) ? 1 : 0) -
    (app.keyboard.isPressed(pc.KEY_A) || app.keyboard.isPressed(pc.KEY_LEFT) ? 1 : 0);
  const vertical =
    (app.keyboard.isPressed(pc.KEY_W) || app.keyboard.isPressed(pc.KEY_UP) ? 1 : 0) -
    (app.keyboard.isPressed(pc.KEY_S) || app.keyboard.isPressed(pc.KEY_DOWN) ? 1 : 0);

  const movement = new pc.Vec3(horizontal, vertical, 0);
  if (movement.lengthSq() > 0) {
    movement.normalize().mulScalar(state.playerSpeed * dt);
    player.translate(movement);
  }

  const p = player.getPosition();
  player.setPosition(
    clamp(p.x, -world.width + 0.8, world.width - 0.8),
    clamp(p.y, -world.height + 0.8, world.height - 0.8),
    0,
  );

  enemies.forEach((enemy) => {
    const enemyPos = enemy.entity.getPosition();
    enemyPos.x += enemy.velocity.x * dt;
    enemyPos.y += enemy.velocity.y * dt;

    if (enemyPos.x > world.width - 0.8 || enemyPos.x < -world.width + 0.8) {
      enemy.velocity.x *= -1;
    }
    if (enemyPos.y > world.height - 0.8 || enemyPos.y < -world.height + 0.8) {
      enemy.velocity.y *= -1;
    }

    enemyPos.x = clamp(enemyPos.x, -world.width + 0.8, world.width - 0.8);
    enemyPos.y = clamp(enemyPos.y, -world.height + 0.8, world.height - 0.8);
    enemy.entity.setPosition(enemyPos.x, enemyPos.y, 0);
  });

  const playerPos = player.getPosition();
  const orbPos = collectible.getPosition();
  if (playerPos.distance(orbPos) < 1.1) {
    state.score += 1;
    state.remainingTime = Math.min(state.remainingTime + 3, 60);
    placeCollectible();
  }

  const hit = enemies.some((enemy) => playerPos.distance(enemy.entity.getPosition()) < 1.05);
  if (hit) {
    endGame(`Carpisma! Final skorun: ${state.score}`);
  }

  updateUi();
});

window.addEventListener('resize', () => app.resizeCanvas(canvas.width, canvas.height));
