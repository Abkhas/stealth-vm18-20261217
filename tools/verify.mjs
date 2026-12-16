// Verifies THREE SECONDS LATE: counts summed from campaign data,
// the echo rules the cover teaches, and the headless bot campaign.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const G = require('../game/campaign.js');

let checks = 0;
function eq(actual, expected, label) {
  checks++;
  if (actual !== expected) {
    console.error('FAIL', label, 'got', actual, 'want', expected);
    process.exit(1);
  }
}
function ok(cond, label) { eq(Boolean(cond), true, label); }

// Honest scale, summed from the yard table.
eq(G.TOTALS.yards, 18, '18 cloisters');
eq(G.TOTALS.wardens, 99, '99 wardens summed');
eq(G.TOTALS.kinds, 6, '6 warden kinds');
eq(G.TOTALS.hides, 90, '90 alcove hides summed');
eq(G.TOTALS.stars, 54, '18 x 3 = 54 stars');
eq(G.TOTALS.bells, 8910, '$8,910 of bells summed');
eq(G.TOTALS.tools, 5, '5 priced tools');
eq(G.YARDS[6].bell, 420, 'yard 7 bell is the $420 cover bell');
eq(G.YARDS[6].kinds[0], 'captain', 'Captain Sorrel Vane guards yard 7');
ok(G.YARDS.every(y => y.kinds.length === y.wardens), 'every yard roster matches its count');
ok(G.TOOLS.every(t => t.price > 0 && t.loss.length > 8), 'every tool is priced with a loss');
eq(G.TOOLS[0].price, 18, 'pebble costs $18, as the cover option says');

// The echo loop the cover teaches.
eq(G.echoFor('walk').delay, 3, 'walking steps echo 3 seconds late');
eq(G.echoFor('sprint').delay, 2, 'sprinting steps echo at 2 seconds');
ok(G.echoFor('sprint').radius > G.echoFor('walk').radius, 'sprint echoes are louder');
eq(G.echoFor('crouch'), null, 'crouching is silent');
eq(G.searchAfter(0), 100, 'search starts at 100%');
eq(G.searchAfter(3), 50, 'search decays to 50% at 3s');
eq(G.searchAfter(6), 0, 'search is gone at 6s');
eq(G.searchAfter(6, 2), 25, 'a pebble makes wardens search 2s longer');
ok(G.heardBy('listener', G.echoFor('walk'), 260), 'a Listener hears a walk echo at 260');
ok(!G.heardBy('lantern', G.echoFor('walk'), 260), 'a Lantern does not');
ok(G.heardBy('captain', G.echoFor('sprint'), 330), 'Sorrel Vane hears a sprint echo at 330');
eq(G.ECHO.nearMissAt, 70, 'near miss begins at 70% detection');

// Cover arithmetic: purse can pay the pebble, options are distinct.
ok(G.COVER.purse >= G.COVER.options[2].cost, 'purse $96 covers the $18 pebble');
eq(G.COVER.options.length, 3, 'three numbered cover options');
ok(G.COVER.detection >= G.ECHO.nearMissAt && G.COVER.detection < 100,
  'cover detection 82% is a live near miss, not a capture');

// Headless bot over all 18 yards, measured not claimed.
const bot = G.botCampaign();
ok(bot.finished >= 12 && bot.finished <= 18, 'bot finishes a believable share');
ok(bot.spend > 0, 'bot actually spends on tools');
ok(bot.echoesHeard > 0, 'wardens hear bot echoes and hunt empty corners');
console.log('THREE SECONDS LATE verify: ' + checks + ' checks PASS');
console.log('scale: 18 cloisters x 3 stars = 54 stars · 99 wardens · 6 kinds · ' +
  '90 hides · 5 priced tools · $8,910 bells');
console.log('bot: finished ' + bot.finished + '/' + bot.of + ' yards, spent $' +
  bot.spend + ', purse $96 -> $' + bot.purseEnd + ', near misses ' +
  bot.nearMisses + ', echoes heard ' + bot.echoesHeard +
  (bot.failed.length ? ', failed yards ' + bot.failed.join(',') : ', no failed yards'));
