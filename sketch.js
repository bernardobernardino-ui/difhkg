let x = 200;
let y = 200;
let velocidade = 5;
let vida = 100;
let pontuacao = 0;
let ultimoTempoScore = 0;
let nextBossScore = 500;
let boss = null;
let bossProjectiles = [];
let bolas = [];
let tempoParaNovaBola = 0;
let bossFightCount = 0;
let blackBallChanceBase = 1 / 50;
let blackBallChanceMultiplier = 1;
let lifeBallChance = 0.20; // 20% de chance
let lifeBallHealAmount = 100; // cura 100
let cnv = null;
let restartButton = null;
// (apagões e whiteouts removidos)

function setup() {
  cnv = createCanvas(800, 600);
  lastRouletteSpin = millis();
}

function draw() {
  // fundo: caverna por padrão, inferno quando chefe ativo
  if (boss) desenharInferno(); else desenharCaverna();
  
  // blackout and whiteout features removed

  if (vida <= 0) {
    mostrarGameOver();
    return;
  }

  atualizarPontuacao();
  verificarBoss();
  moverPessoa();
  gerarBolas();
  atualizarBolas();
  atualizarBoss();
  desenharPessoa(x, y);
  desenharHUD();
}

function atualizarPontuacao() {
  if (ultimoTempoScore === 0) ultimoTempoScore = millis();
  while (millis() - ultimoTempoScore >= 1000) {
    pontuacao += 10;
    ultimoTempoScore += 1000;
  }
}

function verificarBoss() {
  if (!boss && pontuacao >= nextBossScore) {
    bossFightCount += 1;
    blackBallChanceMultiplier *= 2;
    let bossBaseDamage = 40 + bossFightCount * 10; // 1º boss: 50, 2º boss: 60, 3º boss: 70
    boss = {
      x: width / 2,
      y: 120,
      tamanho: 100,
      shootTimer: 0,
      attackEndTime: millis() + 20000,
      shotsPerVolley: 25, // 5x mais que o valor original de 5
      currentProjectileDamage: bossBaseDamage,
      damageIncrement: 10
    };
    nextBossScore += 500;
    // iniciar blackout de 5 segundos quando o chefe surge
    blackoutActive = true;
    blackoutStartTime = millis();
    blackoutEndTime = millis() + 5000;
    // remover todas as bolas existentes
    bolas = [];
    bossProjectiles = [];
  }
}

function verificarWhiteout() {
  // removed
}

function verificarBlackout() {
  // removed
}

function atualizarBoss() {
  if (!boss) return;

  desenharBoss(boss);

  boss.shootTimer += 1;
  if (boss.shootTimer >= 45) {
    boss.shootTimer = 0;
    // dispare várias balas (multiplicador aplicado aqui)
    for (let i = 0; i < boss.shotsPerVolley; i++) {
      let ang = atan2(y - boss.y, x - boss.x) + random(-0.6, 0.6);
      bossProjectiles.push({
        x: boss.x,
        y: boss.y,
        vx: cos(ang) * 5,
        vy: sin(ang) * 5,
        tamanho: 12,
        dano: boss.currentProjectileDamage
      });
    }
    boss.currentProjectileDamage += boss.damageIncrement;
  }

  // atualizar projéteis do chefe
  for (let i = bossProjectiles.length - 1; i >= 0; i--) {
    let tiro = bossProjectiles[i];
    tiro.x += tiro.vx;
    tiro.y += tiro.vy;
    fill(255, 80, 80);
    noStroke();
    ellipse(tiro.x, tiro.y, tiro.tamanho);

    if (dist(tiro.x, tiro.y, x, y) < tiro.tamanho / 2 + 20) {
      vida -= tiro.dano;
      bossProjectiles.splice(i, 1);
      continue;
    }
    if (tiro.x < -20 || tiro.x > width + 20 || tiro.y < -20 || tiro.y > height + 20) {
      bossProjectiles.splice(i, 1);
    }
  }

  if (millis() > boss.attackEndTime) {
    // recompensa por sobreviver ao chefe
    vida += 100;
    boss = null;
    bossProjectiles = [];
  }
}

function desenharBoss(b) {
  let bsize = boss.tamanho;
  fill(180, 30, 30);
  stroke(0);
  strokeWeight(4);
  ellipse(boss.x, boss.y, bsize);
  noStroke();
  fill(0);
  ellipse(boss.x - 18, boss.y - 10, 14, 18);
  ellipse(boss.x + 18, boss.y - 10, 14, 18);
  fill(255);
  ellipse(boss.x - 18, boss.y - 10, 6, 8);
  ellipse(boss.x + 18, boss.y - 10, 6, 8);
  stroke(0);
  strokeWeight(3);
  noFill();
  arc(boss.x, boss.y + 16, 48, 28, 0, PI);
}

function desenharCaverna() {
  // tom escuro, paredes rochosas
  background(30, 30, 40);
  noStroke();
  for (let i = 0; i < 8; i++) {
    fill(40 + i * 6, 35 + i * 4, 45 + i * 3);
    rect(0, i * (height / 8), width, height / 8);
  }
  // luz fraca no centro
  for (let r = 300; r > 0; r -= 40) {
    fill(0, 0, 0, map(r, 0, 300, 50, 0));
    ellipse(width / 2, height / 2 + 40, r, r / 2);
  }
}

function desenharInferno() {
  // fundo inferno: tonalidades quentes e gradiente
  for (let y = 0; y < height; y++) {
    let t = map(y, 0, height, 0, 1);
    let r = lerp(40, 220, t);
    let g = lerp(10, 80, t);
    let b = lerp(20, 30, t);
    stroke(r, g, b);
    line(0, y, width, y);
  }
  noStroke();
  // chamas frontais
  for (let i = 0; i < 30; i++) {
    let px = random(width);
    let py = random(height - 100, height);
    let sz = random(20, 80);
    fill(255, random(100, 180), 0, 120);
    ellipse(px, py, sz, sz * 1.6);
  }
}

function moverPessoa() {
  // guardar posição anterior
  let xAnterior = x;
  let yAnterior = y;
  
  // aplicar movimento
  if (keyIsDown(LEFT_ARROW)) x -= velocidade;
  if (keyIsDown(RIGHT_ARROW)) x += velocidade;
  if (keyIsDown(UP_ARROW)) y -= velocidade;
  if (keyIsDown(DOWN_ARROW)) y += velocidade;
  
  x = constrain(x, 20, width - 20);
  y = constrain(y, 20, height - 20);
  
  // calcular distância movida
  let distancia = dist(xAnterior, yAnterior, x, y);
  
}

function desenharPessoa(px, py) {
  fill(255, 220, 180);
  noStroke();
  ellipse(px, py, 40, 40);
  stroke(0);
  strokeWeight(4);
  line(px, py + 20, px, py + 60);
  line(px - 20, py + 40, px + 20, py + 40);
  line(px, py + 60, px - 18, py + 90);
  line(px, py + 60, px + 18, py + 90);
}

function gerarBolas() {
  if (frameCount > tempoParaNovaBola) {
    // chance de gerar uma bola preta que causa 100 de dano, dobra a cada novo chefe
    let blackBallChance = min(1, blackBallChanceBase * blackBallChanceMultiplier);
    if (random() < blackBallChance) {
      bolas.push({
        x: random(20, width - 20),
        y: -20,
        tamanho: 30,
        velocidadeY: random(4, 7),
        cor: color(0),
        isLife: false,
        isBlack: true,
        dano: 100
      });
    } else if (random() < lifeBallChance) {
      // bolinha de cura (azul ciano)
      bolas.push({
        x: random(20, width - 20),
        y: -20,
        tamanho: 28,
        velocidadeY: random(2, 4),
        cor: color(0, 200, 255),
        isLife: true
      });
    } else {
      bolas.push({
        x: random(20, width - 20),
        y: -20,
        tamanho: random(18, 30),
        velocidadeY: random(3, 6),
        cor: color(random(150, 255), random(100, 255), random(100, 255)),
        isLife: false
      });
    }
    tempoParaNovaBola = frameCount + int(random(12, 30));
  }
}

function atualizarBolas() {
  for (let i = bolas.length - 1; i >= 0; i--) {
    let bola = bolas[i];
    bola.velocidadeY += 0.15;
    bola.y += bola.velocidadeY;
    fill(bola.cor);
    noStroke();
    ellipse(bola.x, bola.y, bola.tamanho);
    if (dist(bola.x, bola.y, x, y) < bola.tamanho / 2 + 20) {
      if (bola.isLife) {
        vida += lifeBallHealAmount;
      } else if (bola.isBlack) {
        // bola preta causa morte instantânea
        vida = 0;
      } else {
        vida -= 10;
      }
      bolas.splice(i, 1);
      continue;
    }
    if (bola.y - bola.tamanho / 2 > height) bolas.splice(i, 1);
  }
}

function desenharHUD() {
  fill(0);
  noStroke();
  textSize(18);
  textAlign(LEFT, TOP);
  text('Vida: ' + max(0, vida), 20, 20);
  text('Pontos: ' + pontuacao, 20, 45);
  text('Próximo chefe: ' + nextBossScore, 20, 70);
  text('Bolinha preta: morte instantânea', 20, 95);
  text('Bolinha azul ciano: cura ' + lifeBallHealAmount, 20, 120);
  if (boss) text('CHEFE ATIVO!', 20, 145);
}

function mostrarGameOver() {
  background(30);
  fill(255, 0, 0);
  textAlign(CENTER, CENTER);
  textSize(56);
  text('GAME OVER', width / 2, height / 2 - 20);
  textSize(24);
  fill(255);
  text('Pontos finais: ' + pontuacao, width / 2, height / 2 + 30);

  // criar botão de reiniciar (apenas uma vez)
  if (!restartButton) {
    restartButton = createButton('Clique aqui para jogar novamente');
    restartButton.style('font-size', '18px');
    restartButton.style('padding', '8px 14px');
    // posicionar abaixo do canvas
    let rect = cnv.elt.getBoundingClientRect();
    let bx = rect.left + width / 2 - 120;
    let by = rect.top + height / 2 + 70;
    restartButton.position(bx, by);
    restartButton.mousePressed(resetGame);
  }
}

function resetGame() {
  // remover botão se existir
  if (restartButton) {
    restartButton.remove();
    restartButton = null;
  }
  // resetar estado do jogo
  vida = 100;
  pontuacao = 0;
  ultimoTempoScore = millis();
  nextBossScore = 500;
  bossFightCount = 0;
  blackBallChanceMultiplier = 1;
  boss = null;
  bossProjectiles = [];
  bolas = [];
  tempoParaNovaBola = 0;
  x = width / 2;
  y = height / 2;
  // limpar blackout
  // blackout/whiteout removed
}

function atingiuPessoa(bola, px, py) {
  let distancia = dist(bola.x, bola.y, px, py);
  return distancia < bola.tamanho / 2 + 20;
}
