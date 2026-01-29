let faceMesh;
let handPose;
let video;
let faces = [];
let hands = [];
let sonido;
let prendido = false;
let pinch = 0;

function preload() {
  handPose = ml5.handPose();
  faceMesh = ml5.faceMesh({ maxFaces: 1 });
  sonido = loadSound("Luces.mp3");
}

function setup() {
  createCanvas(800, 600);
  video = createCapture(VIDEO);
  video.size(800, 600);
  video.hide();

  handPose.detectStart(video, gotHands);
  faceMesh.detectStart(video, gotFaces);

  sonido.setVolume(0);
}

function draw() {
  image(video, 0, 0, width, height);

  // Si hay cara y mano → aparece nariz
  if (faces.length > 0 && hands.length > 0) {
    let nariz = faces[0].keypoints[1];

    let dedo = hands[0].index_finger_tip;
    let pulgar = hands[0].thumb_tip;

    pinch = dist(dedo.x, dedo.y, pulgar.x, pulgar.y);

    let r = map(pinch, 0, 60, 255, 0);
    let g = map(pinch, 60, 120, 0, 255);
    let b = map(pinch, 100, 230, 0, 255);

    r = constrain(r, 0, 255);
    g = constrain(g, 0, 255);
    b = constrain(b, 0, 255);

    let ctx = drawingContext;

    ctx.shadowBlur = 30;
    ctx.shadowColor = `rgb(${r}, ${g}, ${b})`;

    let tamanariz = map(pinch, 20, 200, 20, 120);
    tamanariz = constrain(tamanariz, 12, 55);

    noStroke();
    fill(r, g, b);
    circle(nariz.x, nariz.y, tamanariz);

    ctx.shadowBlur = 0;

    let vol = map(pinch, 0, 200, 0, 0.15);
    vol = constrain(vol, 0, 0.15);
    sonido.setVolume(vol);

    if (!prendido) {
      sonido.play();
      prendido = true;
    }
  } else {
    if (prendido) {
      sonido.stop();
      prendido = false;
    }
  }
}

function gotHands(resultados) {
  hands = resultados;
}

function gotFaces(resultados) {
  faces = resultados;
}
