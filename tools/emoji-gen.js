// Builds the emoji data of the Million keyboard (EMC/EMF/EMFC/EMF2 in index.html) from unicode-emoji-json@0.6.0 data-by-group.json (Emoji <= 14.0, iOS order).
// usage: npm pack unicode-emoji-json@0.6.0 && tar xzf unicode-emoji-json-0.6.0.tgz && node tools/emoji-gen.js package/data-by-group.json > data.js
const d=require(require("path").resolve(process.argv[2]));
const ok=e=>parseFloat(e.emoji_version)<=14;
const G={};for(const g of d)G[g.name]=g.emojis.filter(ok).map(e=>e.emoji);
const sportB=[..."🏋🤼🤸⛹🤺🤾🏌🏇🧘🏄🏊🤽🚣🧗🚵🚴🤹⛷🏂🪂"];
const isSp=e=>sportB.includes([...e][0]);
// check tone rule
const tone=e=>/\p{Emoji_Modifier_Base}/u.test(e)&&!/^[👯🤼👪]|‍[👦👧]/u.test(e);
for(const g of d)for(const e of g.emojis)if(ok(e)&&tone(e.emoji)!==e.skin_tone_support)console.error("MIS",e.emoji);
const people=[...G["Smileys & Emotion"],...G["People & Body"].filter(e=>!isSp(e))];
const sp=G["People & Body"].filter(isSp);
const K=e=>e.replace(/\uFE0F/g,"");
const take=list=>list.split(" ").map(x=>{for(const g in G){const i=G[g].findIndex(e=>K(e)===K(x));if(i>=0)return G[g].splice(i,1)[0]}console.error("NOPE",x);return null}).filter(Boolean);
const actA=take("⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸ 🥌 🎿"),actB=take("🏆 🥇 🥈 🥉 🏅 🎖 🏵 🎗 🎫 🎟 🎪 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🪘 🎷 🎺 🪗 🎸 🪕 🎻 🎲 ♟ 🎯 🎳 🎮 🎰 🧩");
const act=[...actA,...sp,...actB,...G["Activities"]];
const fl=G["Flags"];const ri=e=>{const c=[...e];return c.length===2&&c.every(x=>x.codePointAt(0)>=0x1F1E6&&x.codePointAt(0)<=0x1F1FF)};
const flO=fl.filter(e=>!ri(e)),flC=fl.filter(ri).map(e=>[...e].map(x=>String.fromCharCode(x.codePointAt(0)-0x1F1E6+65)).join(""));
const fi=fl.findIndex(ri);
const cats=[people,G["Animals & Nature"],G["Food & Drink"],act,G["Travel & Places"],G["Objects"],G["Symbols"]];
// strip FE0F? keep as-is (fully qualified)
const out="EMC=["+cats.map(c=>JSON.stringify(c.join(" "))).join(",")+"],\nEMF="+JSON.stringify(flO.slice(0,fi).join(" "))+",EMFC="+JSON.stringify(flC.join(""))+",EMF2="+JSON.stringify(flO.slice(fi).join(" "))+",";
process.stdout.write(out);
console.error(Buffer.byteLength(out),cats.map(c=>c.length),flO.length,flC.length,fi);
