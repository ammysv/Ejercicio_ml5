let osc;
let isOn = false;
let faceMesh;
let handPose;
let video;
let hands = [];
let faces = [];

let options = { maxFaces: 1, refineLandmarks: false, flipHorizontal: false };
let pinch = 0;
let rojo;

function preload() {
  handPose = ml5.handPose();
  faceMesh = ml5.faceMesh(options);
}

function setup() {
  createCanvas(800, 600);
  video = createCapture(VIDEO);
  video.size(800, 600);
  video.hide();
  handPose.detectStart(video, gotHands);
  faceMesh.detectStart(video, gotFaces);

  osc = new p5.Oscillator("square");
  osc.amp(0.03);
}

function draw() {
  background(225);

  image(video, 0, 0, width, height);
  //nariz roja
  if (faces.length > 0 && hands.length > 0) {
    let face = faces[0];

    // PUNTO DE LA NARIZ (keypoint 1)
    let nariz = face.keypoints[1];

    if (hands.length > 0) {
      let finger = hands[0].index_finger_tip; // cuando los dedos están juntos → 0 (transparente)
      let thumb = hands[0].thumb_tip; // cuando están separados → 255 (rojo fuerte)

      pinch = dist(finger.x, finger.y, thumb.x, thumb.y);

      rojo = constrain(map(pinch, 0, 200, 0, 255), 0, 255);
    }

    fill(255, 0, 0, rojo);
    noStroke();
    circle(nariz.x, nariz.y, 40);
  }

  //manos y sonido con las manos
  if (hands.length > 0) {
    if (!isOn) {
      osc.start();
      isOn = true;
    }

    let finger = hands[0].index_finger_tip;
    let thumb = hands[0].thumb_tip;

    let centerX = (finger.x + thumb.x) / 2;
    let centerY = (finger.y + thumb.y) / 2;

    let pinch = dist(finger.x, finger.y, thumb.x, thumb.y);

    fill(0, 255, 0, 200);
    stroke(0);
    strokeWeight(2);
    circle(centerX, centerY, pinch);

    let soni = floor(map(pinch, 0, 400, 0, 3));
    let notas = [523, 587, 659, 698, 784, 880, 987, 1046]; // 8 tonos típicos de luces navideñas
    osc.freq(notas[soni]);
  } else {
    if (isOn) {
      osc.stop();
      isOn = false;
    }
  }
}

function gotHands(results) {
  hands = results;
}
function gotFaces(results) {
  faces = results;
}
