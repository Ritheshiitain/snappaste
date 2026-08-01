const fs = require('fs');
const path = require('path');

const destDir = path.join(__dirname, 'frontend', 'public');
if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

const srcVideo = "c:\\Users\\RITHESH\\Downloads\\but_i_want_to_add_the_screen_c.mp4";
const destVideo = path.join(destDir, 'send-animation.mp4');
if (fs.existsSync(srcVideo)) {
  fs.copyFileSync(srcVideo, destVideo);
  console.log('Video copied successfully!');
}

const srcBg = "c:\\Users\\RITHESH\\Downloads\\Gemini_Generated_Image_rynimmrynimmryni.png";
const destBg = path.join(destDir, 'home-bg.png');
if (fs.existsSync(srcBg)) {
  fs.copyFileSync(srcBg, destBg);
  console.log('Background image copied successfully!');
}

