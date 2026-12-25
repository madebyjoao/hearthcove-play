// Villager stories: chapters, story orders, friendship and clues. Pure rules and text, shared by the game and the sim.
// One chapter at a time, in the order the houses open. The answer to the mystery is in SPOILERS.md.
// S.story = { ch: { house: { i: intro seen, o: orders served, e: ending seen } }, pt: { who: friendship points }, hi: { who: day }, got: { who: hearts collected }, tale: { who: 1 } }
import { CH, HOUSE_ORDER, RESIDENT, NAMES, met, houseDone, openHouse } from './rules.js?v=0de6f16aad';

export const CHAPTERS = {
  tavern: { who: 'bram', t: 'The Night the Sky Sang',
    intro: [['bram', 'Well now, a new face! Welcome to the Drowsy Kraken. Sit, sit.'], ['bram', "You've seen the town. One night of storm, and half of Hearthcove was gone."], ['me', 'It must have been terrible weather.'], ['bram', "That's the odd part. There wasn't a cloud in the sky."], ['bram', "Help me fill the pantry and I'll tell you what I heard that night. Nobody thinks well on an empty stomach."]],
    orders: [{ w: [['hearth', 3]], say: 'Something sweet for the breakfast table.', ty: 'Berries! Now it smells like home again.' }, { w: [['hearth', 4], ['hearth', 2]], say: 'The builders are hungry, and hungry builders are slow.', ty: 'They cheered so loudly the lamp fell down.' }, { w: [['hearth', 5], ['hearth', 3]], say: 'My stew needs a proper bowl. The old one went out to sea.', ty: 'My grandmother would be proud. She was never proud.' }],
    end: [['bram', "Look at this place. Full tables and a warm fire. I'd forgotten what that sounds like."], ['bram', 'Now, my side of the deal. I was up late that night, washing mugs.'], ['bram', 'And I heard humming. Big and low, far out over the water. A slow tune, with the ending missing.'], ['me', 'A storm that hums?'], ['bram', "I told Fen. Fen didn't laugh. You should ask why."]],
    clue: ['note', 'A tune with no ending', 'Bram heard the storm humming a slow tune over the water. It stopped before the end.'] },
  home1: { who: 'fen', t: 'What the Fish Knew',
    intro: [['fen', "Shh. You'll scare the... oh. There's nothing left to scare. Hello."], ['fen', "Bram sent you about the humming, didn't he?"], ['me', "He said you didn't laugh."], ['fen', 'Because the fish left the day before the storm. All of them. Fish always know.'], ['fen', "Help me get my lines back in the water. I want to see what's still down there."]],
    orders: [{ w: [['sea', 3], ['hearth', 3]], say: 'A good rod, and something to eat while I wait.', ty: 'Now I wait. I am very good at waiting.' }, { w: [['sea', 4], ['hearth', 4]], say: 'Strong rope. I want to go deeper this time.', ty: 'Thirty fathoms! The rope held.' }, { w: [['sea', 5], ['sea', 4]], say: 'Something is pulling at my net. I need all my tackle.', ty: "Got it! It's... not a fish." }],
    end: [['fen', "They're back! Did you see? Three herring and a very rude crab."], ['fen', 'But this came up in the net too. Go on, hold it.'], ['me', "It's cold. And it tingles!"], ['fen', 'A silver scale, as wide as my hand. No fish I know wears that.'], ['fen', 'Sir Aldo knows metal better than anyone. Show him.']],
    clue: ['scale', 'The silver scale', "Fen's net caught a cold silver scale. It tingles, and it didn't come from a fish."] },
  forge: { who: 'aldo', t: 'Three Knocks',
    intro: [['aldo', 'Halt! Ah, forgive me. Forty years a knight, two years a smith. Old habits.'], ['aldo', "Fen's scale? Let me see. Hm. My fingers buzz. I have felt that once before."], ['me', 'When?'], ['aldo', "The night my fire went out. I'll show you, but first this forge needs work."], ['aldo', 'A cold forge is a sad thing. Help me put mine to use again.']],
    orders: [{ w: [['forge', 4]], say: 'A small blade first. My hands must remember.', ty: 'They remember. My back does too, sadly.' }, { w: [['forge', 5], ['hearth', 4]], say: 'The young ones want to train. They also want lunch.', ty: 'They train like lions. They eat like lions, too.' }, { w: [['forge', 6], ['sea', 4]], say: 'One heavy piece, and rope to haul it up the hill.', ty: 'Magnificent! I could weep. I will not, but I could.' }],
    end: [['aldo', 'Hear that? A proper hammer on a proper anvil. Thank you, friend.'], ['aldo', 'Now look here, by the door. Three marks, burned into the stone. Lightning did that.'], ['me', 'Three, all in a row?'], ['aldo', 'Knock. Knock. Knock. And then it waited. I have met many storms, and none of them ever knocked.'], ['aldo', 'Big Olaf saw something too, up at the Roost. He will not speak of it. Perhaps to you.']],
    clue: ['knock', 'Three knocks', 'Lightning struck beside the forge door three times and then waited, as if someone was knocking.'] },
  roost: { who: 'olaf', t: 'The Warm Nest',
    intro: [['olaf', 'Quiet steps, please! The little ones are sleeping.'], ['olaf', "Big Olaf does not like to talk about that night. But you have kind hands. So."], ['me', 'Were the dragons afraid?'], ['olaf', 'No! That is the strange thing. Thunder everywhere, and they sat at the window and sang.'], ['olaf', 'Help me make the Roost warm again. Then I show you something nobody has seen.']],
    orders: [{ w: [['sea', 5], ['hearth', 5]], say: 'Dragons like fish. Olaf likes stew. We share.', ty: 'We did not share. The dragons ate everything.' }, { w: [['forge', 6], ['hearth', 5]], say: 'An axe for firewood. Big nests need big fires.', ty: 'So warm! Even the eggs are smiling.' }, { w: [['hearth', 6], ['sea', 6]], say: 'A feast for the whole Roost. Everybody is invited.', ty: 'Best feast ever. One curtain is on fire. Only one!' }],
    end: [['olaf', 'So many happy dragons! Olaf is not crying. It is smoke.'], ['olaf', 'Come, behind the rocks. You see? A nest.'], ['me', "It's huge. Whose is it?"], ['olaf', 'Not ember, not tide, not gold. I know every dragon in this cove, and I do not know this one.'], ['olaf', 'I found it the morning after the storm. It was empty. And it was still warm.']],
    clue: ['nest', 'The warm nest', 'Behind the Roost is a nest too big for any dragon Olaf knows. The morning after the storm it was empty, and still warm.'] },
};
export const STORY_HOUSES = HOUSE_ORDER.filter(h => CHAPTERS[h]);
// a last scene for a very good friend
export const TALES = {
  bram: [['bram', "Can you keep a secret? I've never sailed further than the end of the pier."], ['me', 'But all your stories! The whale, the pirates...'], ['bram', "Other people's. They come in cold, they tell me, and I keep them warm until someone needs one."], ['bram', "Yours is my favourite, you know. The one who came to a broken town and stayed."]],
  fen: [['fen', 'I used to think the sea took things because it was angry.'], ['fen', "My gran said no. It just doesn't know its own strength. Like a big dog."], ['me', 'Do you still believe that?'], ['fen', 'I do now. Sit with me a while? You can hold the good rod.']],
  aldo: [['aldo', 'Do you know why I gave up the sword? I never lost a fight. I was simply tired of winning them.'], ['aldo', 'With a sword you can only end things. With a hammer, you may begin some.'], ['me', 'You make very fine beginnings, Sir Aldo.'], ['aldo', 'Hmph. Dust in my eye. It is a forge, there is always dust.']],
  olaf: [['olaf', 'When Olaf was small, everybody ran away. Too big, too loud. Even the cows.'], ['olaf', 'Then one little dragon fell asleep in my hat. It did not mind the loud.'], ['me', 'Is that why you keep them?'], ['olaf', 'No, no. They keep me. And now you keep me too. Come, I hug you. Gently!']],
};
// what they say when you meet them in the street: more lines come with 0, 1, 2 and 4 hearts
export const SAYS = {
  bram: ['Stew today. Also stew tomorrow.', 'Your usual table is free. It always is, for you.', 'I watered the soup, not the ale. Tell no one.', "If you ever need a room, you don't pay. That's final."],
  fen: ['The tide turns in an hour.', 'I named a crab after you. It means well.', 'Good fishing is mostly good sitting.', "It's quieter when you're here. The nice kind of quiet."],
  aldo: ['Stand up straight! Ah. Sorry. Habit.', 'Iron is honest. It tells you when you are wrong.', 'I mended your gate. It was squeaking at me.', 'I would have been proud to ride with you.'],
  olaf: ['Did you see a small dragon? Or a big one?', 'Ember sneezed. We have a new window now.', 'The gold one likes your hair. Do not lie down.', 'You are small, but you are big inside.'],
  marlo: ['A captain without a ship is just a man in a hat.', 'Wind from the west. Good for washing.', "I've drawn you on my map. You're next to the harbour.", 'If I ever sail again, there is a place on board for you.'],
  tansy: ['Fresh flowers! Smell them, smelling is free!', 'Daisies are cheerful and cheap. Like me!', 'I kept the prettiest one for you.', "The town's in bloom again. That's you, that is."],
  tobin: ['Mind the flour. It gets everywhere.', "I'm not going grey, it's the mill.", 'I baked too many buns. On purpose.', 'The mill hums when it is happy. So do I.'],
  nell: ['Speak up, dear. No, not that loud.', 'I dropped a stitch in the spring. Still looking for it.', "You're too thin. Take this scarf.", "I've knitted for three mayors. You're the only one who said thank you."],
  sable: ['Peace on your road.', 'The bell and I get up at the same time.', 'I lit a candle for you. It burned very straight.', 'Some prayers are only two people being quiet together.'],
  wren: ['Measure twice, cut once, swear a little.', "That fence is crooked. It's driving me mad.", 'I carved your name under the bridge. Neatly.', "Give me good oak and good company. I've got both."],
  mirel: ['The stars are restless tonight.', 'You were born under a kind star. I checked.', 'I saw a comet and thought of you. In a good way.', 'I have mapped the whole sky, and I still like it best from here.'],
  pip: ['Who goes there? Oh, hello!', 'I have forty-one keys and thirty-nine doors.', 'The helmet is too big. I am growing into it.', 'When I am tall, I will guard you first of all.'],
};
const IDS = Object.keys(NAMES);

// ---------- where the story is ----------
export function story(S) { const s = S.story ||= {}; for (const k of ['ch', 'pt', 'hi', 'got', 'tale']) s[k] ||= {}; return s }
export const chapterDone = (S, h) => !!story(S).ch[h]?.e;
// the chapter being played: the first unfinished one, if its house has been reached. null: nothing to do for now
export function chapter(S) { const h = STORY_HOUSES.find(x => !chapterDone(S, x)); return h && (openHouse(S) === h || (S.plots[h] || 0) > 0 && (houseDone(S, h) || h === 'tavern')) ? h : null }
// the scene that is waiting: { h, part: 'intro' | 'end' } or null
export function scene(S) { const h = chapter(S); if (!h) return null; const c = story(S).ch[h]; if (!c?.i) return { h, part: 'intro' }; if ((c.o || 0) >= CHAPTERS[h].orders.length && houseDone(S, h)) return { h, part: 'end' }; return null }
export function seen(S, sc) { const c = story(S).ch[sc.h] ||= {}; if (sc.part === 'intro') { c.i = 1; c.o ||= 0 } else if (!c.e) { c.e = 1; befriend(S, CHAPTERS[sc.h].who, 4) } }
// the story order on the board, or null. It waits until you can make everything in it.
export function storyOrder(S) {
  const h = chapter(S); if (!h) return null; const c = story(S).ch[h], ch = CHAPTERS[h]; if (!c?.i || c.o >= ch.orders.length) return null;
  const o = ch.orders[c.o]; if (!o.w.every(([k]) => S.unl[k])) return null; const V = o.w.reduce((a, w) => a + 2 ** w[1], 0);
  return { id: 'story', story: 1, h, i: c.o, of: ch.orders.length, v: 'v_' + ch.who, who: ch.who, n: NAMES[ch.who], wants: o.w.map(([k, t]) => ({ k, t })), say: o.say, ty: o.ty, coins: V * 22 + 40, xp: Math.ceil(V / 2) + 4, e: 0 };
}
export function storyServed(S, o) { story(S).ch[o.h].o = o.i + 1; befriend(S, o.who, 3) }

// ---------- friendship ----------
export const HEARTS = [4, 11, 21, 34, 50];                 // points for each heart
export const HEART_GIFT = [{ coins: 150 }, { gems: 5 }, { keep: 1 }, { coins: 600 }, { gems: 15, tale: 1 }];
export const KEEPSAKE = { bram: 'a barrel of his best', fen: 'a fishing spot', aldo: 'an anvil', olaf: 'a great dragon egg', marlo: 'an old anchor', tansy: 'a giant flower basket', tobin: 'a sheaf of wheat', nell: 'a ball of yarn', sable: 'a stone lantern', wren: 'a carved signpost', mirel: 'a star globe', pip: 'a golden key' };
export const points = (S, w) => story(S).pt[w] || 0;
export const hearts = (S, w) => HEARTS.filter(n => points(S, w) >= n).length;
export function befriend(S, w, n) { const a = hearts(S, w); story(S).pt[w] = points(S, w) + n; return hearts(S, w) > a ? hearts(S, w) : 0 }
export const whoOf = o => o.who || o.v.slice(2);
export const helloToday = (S, w, day) => story(S).hi[w] === day;
export function hello(S, w, day) { if (story(S).hi[w] === day || !met(S).includes(w)) return null; story(S).hi[w] = day; return { up: befriend(S, w, 1) } }
export const line = (S, w, rnd = Math.random) => { const h = hearts(S, w), l = SAYS[w].filter((_, i) => h >= [0, 1, 2, 4][i]); return l[Math.floor(rnd() * l.length)] };
export const heartReady = (S, w) => hearts(S, w) > (story(S).got[w] || 0);
export const anyHeart = S => IDS.some(w => heartReady(S, w));
export function claimHeart(S, w) { if (!heartReady(S, w)) return null; const i = story(S).got[w] = (story(S).got[w] || 0) + 1, g = HEART_GIFT[i - 1]; S.coins += g.coins || 0; S.gems += g.gems || 0; return { i, ...g } }
export const keepsakes = S => IDS.filter(w => (story(S).got[w] || 0) >= 3);
export const taleReady = (S, w) => !!TALES[w] && (story(S).got[w] || 0) >= 5 && !story(S).tale[w];
export const anyTale = S => IDS.some(w => taleReady(S, w));
export const wantName = o => o.wants.map(w => CH[w.k].names[w.t]).join(' and ');
