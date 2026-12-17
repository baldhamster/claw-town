/* NPC 음성 파일 목록. scripts/build-www.mjs 가 assets/voices/{rina,paco,ethan}/*.mp3 를 스캔해 다시 씁니다.
   파일이 아직 없는 음성은 여기에 없고, js/voice.js 는 목록에 있는 음성만 재생합니다. */
window.ClawVoiceManifest = {
  "note": "assets/voices/{rina,paco,ethan}/{voiceId}.mp3",
  "ids": []
};
