# Emberfox — A Tiny Pixel Campfire Survival Tale

[中文说明](README.md) · **Play online:** <https://ww3504615-spec.github.io/emberfox/> · **Source & downloads:** <https://github.com/ww3504615-spec/emberfox> · **40s trailer:** [Bilibili](https://www.bilibili.com/video/BV1pN2PzEExE/) · [MP4](https://github.com/ww3504615-spec/emberfox/releases/download/v1.2.0/emberfox-trailer.mp4)

Emberfox is a compact, original pixel-art survival game packed into **one offline HTML file (about 208 KiB)**. You are a little fox with a teal scarf, bound to a hearth at the edge of a moonlit forest. Survive three nights until dawn, choose firefly blessings, and keep the last flame alive.

Read the Chinese development retrospective, [How Emberfox was made](https://www.bilibili.com/opus/1286993122126987270), for the three-night pacing, single-file trade-offs, and the boundaries of AI-assisted development.

Also watch the new 77-second [developer diary on Bilibili](https://www.bilibili.com/video/BV1tD2AzZEdD/) (Chinese on-screen captions, no voice-over): what AI assisted with, the three-night pacing, a playtest-driven controls change, and our production disclosures.

## v1.2.1 update

The dawn victory summary now includes one small, optional adult support link to Afdian, placed below the main buttons. It is a plain external link: gameplay, balance, ranks and endings are unchanged, no content is gated, and minors are asked not to sponsor. Nothing contacts the network while loading or playing, and keyboard activation of the focused link no longer collides with the victory-screen restart shortcuts. The free game and its existing support options remain unchanged.

## Why it stands out

- **One file, zero dependencies:** hand-crafted pixel sprites, procedural forest, living pixel fire, synthesized chiptune soundtrack and 20+ sound effects. No external images, audio, fonts or network requests.
- **Complete two-minute loop:** three escalating nights, three enemy archetypes, an antlered nightmare boss, ten stackable boons, combo scoring and S/A/B/C ranks.
- **Desktop and mobile:** keyboard/mouse on Windows/macOS/Linux; full-bleed landscape touch layout on Android with automatic native fullscreen request, notch-safe HUD and draggable/re-sizable joystick & dash button.
- **Built carefully:** automated regression tests cover desktop flow, touch controls, layout persistence and multiple aspect ratios.
- **Original and transparent:** created by 守夜小狐制作组 with AI assistance; no third-party assets. Source code: MIT. Original artwork/audio: CC BY 4.0.

## Play

Open [index.html](index.html) in any modern browser, or play online at <https://ww3504615-spec.github.io/emberfox/>.

### Controls

| Action | Keyboard | Touch (landscape) |
| --- | --- | --- |
| Move | `WASD` / arrow keys | virtual joystick |
| Ember dash | `Space` / `Shift` | “冲刺 DASH” button |
| Pause / resume | `P` / `Esc` | pause icon, top-right |
| Fullscreen | `F` or toolbar icon | auto-requested on start; toolbar icon |
| Mute | `M` | speaker icon, top-right |
| Pick a boon | click or `1` `2` `3` | tap a card |
| Customize controls | — | sliders icon on title, or Pause → “调整操控位置”; drag controls, release to save |

Ember bolts auto-target the nearest shadow. Dash grants brief invulnerability. The bonfire burns nearby small enemies and restores one flame point between nights.

## Repository layout

```
index.html          built single-file game
src/                original modular source (CSS / JS / HTML)
build.py            Python 3 stdlib build script -> index.html
screenshots/        desktop & mobile captures
LICENSE             MIT License (code)
LICENSE-ASSETS.md   CC BY 4.0 (original art, music & screenshots)
README.md / README.en.md
```

Rebuild: `cd emberfox && python build.py` (or run from the repository root).

## Verification

Final v1.2 checks: 35/35 touch layout & control tests, 17/17 desktop regression checks, zero runtime errors. Earlier full-screen baseline: 40/40 desktop flow and 30/30 mobile tests. A no-cheat kiting bot finished 12/12 full runs (S×2, A×4, B×6).

For v1.2.1, the rebuilt single HTML was opened in a real browser with a local QA driver that advanced the actual game state through all three nights to the victory screen. The support link was hidden on the title screen, visible only on victory, used the expected Afdian URL, and caused zero resource requests. Keyboard events on it stayed in victory mode instead of restarting. We did not click the link, donate or recharge our own account.

## License & support

- Code: [MIT License](LICENSE).
- Original art, music and screenshots: [CC BY 4.0](LICENSE-ASSETS.md).
- The game is free to play: every blessing and ending is available without paying, and no in-game advantages are sold. Optional voluntary support helps the creator keep making tiny worlds and is never required or aimed at minors. If you would like to support us, you can [buy the studio a cup of hot cocoa on Afdian](https://ifdian.net/a/emberfox) (¥8 for one month; no need to continue), or use the platform's native “充电” (Charge) button on the [Bilibili trailer page](https://www.bilibili.com/video/BV1pN2PzEExE/).

If this little hearth brightened your night, a star on GitHub or a friendly game video is a wonderful way to support it.
