// Studio audio files (for example made on the ElevenLabs website).
// 1. Put the file in the matching folder under docs/audio/
// 2. List it here under its key. Several files for one key = the game picks one at random.
// 3. Bump VERSION in sw.js.
// Keys and the exact lines to record are in docs/audio/VOICE-PACK.md.
// A recording made on the parent screen always wins over a file here.
self.AUDIO_FILES = {
  'announce.legendary': ['audio/announce/legendary-2.mp3'],
  'announce.boss_incoming': ['audio/announce/boss_incoming-1.mp3'],
  'announce.comeback': ['audio/announce/comeback-1.mp3'],
  // 'boss.a_e': ['audio/boss/a_e.mp3'],
  // 'sound.igh': ['audio/sound/igh.mp3'],
  // 'story.lake': ['audio/story/lake.mp3'],
  // 'word.night': ['audio/word/night.mp3'],
};
