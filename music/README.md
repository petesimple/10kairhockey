# 10K HOURS | Temporary Season One Soundtrack

Eleven original instrumental 16-bit arcade themes, generated for the game
as temporary music pending collaboration with contributing musicians.

| Floor | Cue | File | Approximate loop |
| --- | --- | --- | --- |
| 1 | Clubhouse Courtship (of the Puck) | 01-clubhouse.mp3 | 22.5 s |
| 2 | Scuba in the Soda Fountain | 02-super-rad.mp3 | 24 s |
| 3 | Puck Around the Prairie | 03-chicago.mp3 | 29.1 s |
| 4 | The Spudfather's Campaign March | 04-idaho.mp3 | 28.2 s |
| 5 | Blitz, Please | 05-photon.mp3 | 20 s |
| 6 | State of Emergency (Bring Mallets) | 06-state.mp3 | 27.8 s |
| 7 | Ten Thousand Hours Later | 07-worlds.mp3 | 25.6 s |
| Locker room | Mallets in the Locker | 08-locker.mp3 | 36.78 s |
| Intermissions and parade | Escalators, Temporarily Stairs | 09-intermission.mp3 | 31.88 s |
| Both stores | Pucks, Bucks & Bad Decisions | 10-shop.mp3 | 38.28 s |
| Arizona | High Noon at the Puck Corral | 11-arizona.mp3 | 38.28 s |

All files are 128 kbps stereo MP3s. Each was cut near a rhythmic phrase
boundary, blended at the loop seam, leveled to around -20 dBFS RMS,
and checked for decoding and peak levels.

## Replacing a track

Replace the corresponding MP3 using the same filename (prefer a clean
instrumental loop). Then update the title in music.js if desired, bump
the game release and service worker cache version, and redeploy.
The audio engine loads one track at a time and loops the decoded buffer.
No changes to levels or saves are needed.

Music and FX have separate 0–100% device-local settings. The defaults
are music 45% and FX 100%. Click or tap Enable Audio if the browser
requires user interaction before playing audio. Music ducks while paused.
Intermission and store tracks now use the same mixer, with the locker room and Arizona getting their own cues. The victory parade switches from Worlds to the intermission cue. The new tracks are normalized to approximately -20 dBFS RMS and have a short seam blend.

The sound files were generated and the audio was analyzed and decoded.
Listening review was not available in this environment; musical seams
and mixes should be reviewed on actual speakers during playtesting.
