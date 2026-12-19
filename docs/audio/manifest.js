// Studio audio files (for example made on the ElevenLabs website).
// 1. Put the file in the matching folder under docs/audio/
// 2. List it here under its key. Several files for one key = the game picks one at random.
// 3. Bump VERSION in sw.js.
// Keys and the exact lines to record are in docs/audio/VOICE-PACK.md.
// A recording made on the parent screen always wins over a file here.
self.AUDIO_FILES = {
  'announce.common': ['audio/announce/common-1.mp3', 'audio/announce/common-2.mp3', 'audio/announce/common-3.mp3'],
  'announce.rare': ['audio/announce/rare-1.mp3', 'audio/announce/rare-2.mp3', 'audio/announce/rare-3.mp3'],
  'announce.epic': ['audio/announce/epic-1.mp3', 'audio/announce/epic-2.mp3', 'audio/announce/epic-3.mp3'],
  'announce.legendary': ['audio/announce/legendary-1.mp3', 'audio/announce/legendary-2.mp3', 'audio/announce/legendary-3.mp3'],
  'announce.boss_incoming': ['audio/announce/boss_incoming-1.mp3', 'audio/announce/boss_incoming-2.mp3', 'audio/announce/boss_incoming-3.mp3'],
  'announce.boss_defeated': ['audio/announce/boss_defeated-1.mp3', 'audio/announce/boss_defeated-2.mp3', 'audio/announce/boss_defeated-3.mp3'],
  'announce.comeback': ['audio/announce/comeback-1.mp3', 'audio/announce/comeback-2.mp3', 'audio/announce/comeback-3.mp3'],
  'announce.quest_complete': ['audio/announce/quest_complete-1.mp3', 'audio/announce/quest_complete-2.mp3', 'audio/announce/quest_complete-3.mp3'],
  'announce.level_complete': ['audio/announce/level_complete-1.mp3', 'audio/announce/level_complete-2.mp3', 'audio/announce/level_complete-3.mp3'],
  'announce.unstoppable': ['audio/announce/unstoppable-1.mp3', 'audio/announce/unstoppable-2.mp3', 'audio/announce/unstoppable-3.mp3'],
  'announce.new_best': ['audio/announce/new_best-1.mp3', 'audio/announce/new_best-2.mp3', 'audio/announce/new_best-3.mp3'],
  // 'boss.a_e': ['audio/boss/a_e.mp3'],
  // 'sound.igh': ['audio/sound/igh.mp3'],
  // 'story.lake': ['audio/story/lake.mp3'],
  // 'word.night': ['audio/word/night.mp3'],
};
