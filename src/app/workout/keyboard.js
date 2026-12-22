const gi = (() => {
  if (!(window.matchMedia && matchMedia("(pointer:coarse)").matches)) return null;
  const NUMRE = /^(numeric|decimal)$/,
    TXTRE = /^(text|search|)$/,
    im = P => (P.dataset.mkp != null ? P.dataset.mkp : P.getAttribute("inputmode") || ""),
    kindOf = P => {
      if (!P || P.readOnly || P.disabled || P.dataset.mkpSys || P.classList.contains("nmk")) return null;
      if (P.tagName === "TEXTAREA") return "txt";
      if (P.tagName !== "INPUT") return null;
      const C = (P.type || "text").toLowerCase(),
        T = im(P);
      return NUMRE.test(T) ? "num" : (C === "text" || C === "search") && TXTRE.test(T) ? "txt" : null;
    };
  // iPhone layouts
  const LAY = {
      ru: [
        ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х"],
        ["ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э"],
        ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю"],
      ],
      uk: [
        ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х"],
        ["ф", "і", "в", "а", "п", "р", "о", "л", "д", "ж", "є"],
        ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю"],
      ],
      en: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
        ["z", "x", "c", "v", "b", "n", "m"],
      ],
    },
    ALT = {
      ru: { "е": ["ё"], "ь": ["ъ"] },
      uk: { "г": ["ґ"], "і": ["ї"], "ь": ["'"] },
      en: {
        "e": ["é", "è", "ê", "ë"],
        "a": ["à", "á", "â", "ä"],
        "o": ["ö", "ó", "ô"],
        "u": ["ü", "ú", "û"],
        "i": ["í", "ï"],
        "n": ["ñ"],
        "c": ["ç"],
        "s": ["ß"],
      },
    },
    SYMALT = {
      "-": ["–", "—", "•"],
      "0": ["°"],
      ".": ["…"],
      "?": ["¿"],
      "!": ["¡"],
      "'": ["’", "‘"],
      '"': ["«", "»", "„", "“", "”"],
      "&": ["§"],
      "/": ["\\"],
      "%": ["‰"],
      "₴": ["₽", "$", "€", "£"],
      "₽": ["₴", "$", "€", "£"],
      "$": ["€", "£", "₴", "₽"],
    },
    CUR = { uk: "₴", ru: "₽", en: "$" },
    N1 = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    S1 = ["[", "]", "{", "}", "#", "%", "^", "*", "+", "="],
    S2 = ["_", "\\", "|", "~", "<", ">", "€", "£", "¥", "•"],
    P3 = [".", ",", "?", "!", "'"],
    EMO = [
      "💪",
      "🔥",
      "🏋️",
      "😴",
      "✅",
      "👍",
      "⚡",
      "🎯",
      "🦵",
      "🍗",
      "🥗",
      "💧",
      "⏱️",
      "📈",
      "😅",
      "🙌",
      "😊",
      "😎",
      "❤️",
      "🤝",
      "👏",
      "😮‍💨",
      "🤕",
      "🧘",
      "🏃",
      "🚴",
      "🥇",
      "📅",
      "🙂",
      "😂",
      "🤔",
      "💯",
    ],
    EMC = [
      "😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 🫠 😉 😊 😇 🥰 😍 🤩 😘 😗 ☺️ 😚 😙 🥲 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🫢 🫣 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫥 😶‍🌫️ 😏 😒 🙄 😬 😮‍💨 🤥 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 😵‍💫 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 🫤 😟 🙁 ☹️ 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 ☠️ 💩 🤡 👹 👺 👻 👽 👾 🤖 😺 😸 😹 😻 😼 😽 🙀 😿 😾 🙈 🙉 🙊 💌 💘 💝 💖 💗 💓 💞 💕 💟 ❣️ 💔 ❤️‍🔥 ❤️‍🩹 ❤️ 🧡 💛 💚 💙 💜 🤎 🖤 🤍 💋 💯 💢 💥 💫 💦 💨 🕳️ 💬 👁️‍🗨️ 🗨️ 🗯️ 💭 💤 👋 🤚 🖐️ ✋ 🖖 🫱 🫲 🫳 🫴 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 🫵 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🦾 🦿 🦵 🦶 👂 🦻 👃 🧠 🫀 🫁 🦷 🦴 👀 👁️ 👅 👄 🫦 👶 🧒 👦 👧 🧑 👱 👨 🧔 🧔‍♂️ 🧔‍♀️ 👨‍🦰 👨‍🦱 👨‍🦳 👨‍🦲 👩 👩‍🦰 🧑‍🦰 👩‍🦱 🧑‍🦱 👩‍🦳 🧑‍🦳 👩‍🦲 🧑‍🦲 👱‍♀️ 👱‍♂️ 🧓 👴 👵 🙍 🙍‍♂️ 🙍‍♀️ 🙎 🙎‍♂️ 🙎‍♀️ 🙅 🙅‍♂️ 🙅‍♀️ 🙆 🙆‍♂️ 🙆‍♀️ 💁 💁‍♂️ 💁‍♀️ 🙋 🙋‍♂️ 🙋‍♀️ 🧏 🧏‍♂️ 🧏‍♀️ 🙇 🙇‍♂️ 🙇‍♀️ 🤦 🤦‍♂️ 🤦‍♀️ 🤷 🤷‍♂️ 🤷‍♀️ 🧑‍⚕️ 👨‍⚕️ 👩‍⚕️ 🧑‍🎓 👨‍🎓 👩‍🎓 🧑‍🏫 👨‍🏫 👩‍🏫 🧑‍⚖️ 👨‍⚖️ 👩‍⚖️ 🧑‍🌾 👨‍🌾 👩‍🌾 🧑‍🍳 👨‍🍳 👩‍🍳 🧑‍🔧 👨‍🔧 👩‍🔧 🧑‍🏭 👨‍🏭 👩‍🏭 🧑‍💼 👨‍💼 👩‍💼 🧑‍🔬 👨‍🔬 👩‍🔬 🧑‍💻 👨‍💻 👩‍💻 🧑‍🎤 👨‍🎤 👩‍🎤 🧑‍🎨 👨‍🎨 👩‍🎨 🧑‍✈️ 👨‍✈️ 👩‍✈️ 🧑‍🚀 👨‍🚀 👩‍🚀 🧑‍🚒 👨‍🚒 👩‍🚒 👮 👮‍♂️ 👮‍♀️ 🕵️ 🕵️‍♂️ 🕵️‍♀️ 💂 💂‍♂️ 💂‍♀️ 🥷 👷 👷‍♂️ 👷‍♀️ 🫅 🤴 👸 👳 👳‍♂️ 👳‍♀️ 👲 🧕 🤵 🤵‍♂️ 🤵‍♀️ 👰 👰‍♂️ 👰‍♀️ 🤰 🫃 🫄 🤱 👩‍🍼 👨‍🍼 🧑‍🍼 👼 🎅 🤶 🧑‍🎄 🦸 🦸‍♂️ 🦸‍♀️ 🦹 🦹‍♂️ 🦹‍♀️ 🧙 🧙‍♂️ 🧙‍♀️ 🧚 🧚‍♂️ 🧚‍♀️ 🧛 🧛‍♂️ 🧛‍♀️ 🧜 🧜‍♂️ 🧜‍♀️ 🧝 🧝‍♂️ 🧝‍♀️ 🧞 🧞‍♂️ 🧞‍♀️ 🧟 🧟‍♂️ 🧟‍♀️ 🧌 💆 💆‍♂️ 💆‍♀️ 💇 💇‍♂️ 💇‍♀️ 🚶 🚶‍♂️ 🚶‍♀️ 🧍 🧍‍♂️ 🧍‍♀️ 🧎 🧎‍♂️ 🧎‍♀️ 🧑‍🦯 👨‍🦯 👩‍🦯 🧑‍🦼 👨‍🦼 👩‍🦼 🧑‍🦽 👨‍🦽 👩‍🦽 🏃 🏃‍♂️ 🏃‍♀️ 💃 🕺 🕴️ 👯 👯‍♂️ 👯‍♀️ 🧖 🧖‍♂️ 🧖‍♀️ 🛀 🛌 🧑‍🤝‍🧑 👭 👫 👬 💏 👩‍❤️‍💋‍👨 👨‍❤️‍💋‍👨 👩‍❤️‍💋‍👩 💑 👩‍❤️‍👨 👨‍❤️‍👨 👩‍❤️‍👩 👨‍👩‍👦 👨‍👩‍👧 👨‍👩‍👧‍👦 👨‍👩‍👦‍👦 👨‍👩‍👧‍👧 👨‍👨‍👦 👨‍👨‍👧 👨‍👨‍👧‍👦 👨‍👨‍👦‍👦 👨‍👨‍👧‍👧 👩‍👩‍👦 👩‍👩‍👧 👩‍👩‍👧‍👦 👩‍👩‍👦‍👦 👩‍👩‍👧‍👧 👨‍👦 👨‍👦‍👦 👨‍👧 👨‍👧‍👦 👨‍👧‍👧 👩‍👦 👩‍👦‍👦 👩‍👧 👩‍👧‍👦 👩‍👧‍👧 🗣️ 👤 👥 🫂 👪 👣",
      "🐵 🐒 🦍 🦧 🐶 🐕 🦮 🐕‍🦺 🐩 🐺 🦊 🦝 🐱 🐈 🐈‍⬛ 🦁 🐯 🐅 🐆 🐴 🐎 🦄 🦓 🦌 🦬 🐮 🐂 🐃 🐄 🐷 🐖 🐗 🐽 🐏 🐑 🐐 🐪 🐫 🦙 🦒 🐘 🦣 🦏 🦛 🐭 🐁 🐀 🐹 🐰 🐇 🐿️ 🦫 🦔 🦇 🐻 🐻‍❄️ 🐨 🐼 🦥 🦦 🦨 🦘 🦡 🐾 🦃 🐔 🐓 🐣 🐤 🐥 🐦 🐧 🕊️ 🦅 🦆 🦢 🦉 🦤 🪶 🦩 🦚 🦜 🐸 🐊 🐢 🦎 🐍 🐲 🐉 🦕 🦖 🐳 🐋 🐬 🦭 🐟 🐠 🐡 🦈 🐙 🐚 🪸 🐌 🦋 🐛 🐜 🐝 🪲 🐞 🦗 🪳 🕷️ 🕸️ 🦂 🦟 🪰 🪱 🦠 💐 🌸 💮 🪷 🌹 🥀 🌺 🌻 🌼 🌷 🌱 🪴 🌲 🌳 🌴 🌵 🌾 🌿 ☘️ 🍀 🍁 🍂 🍃 🪹 🪺 🍄",
      "🍇 🍈 🍉 🍊 🍋 🍌 🍍 🥭 🍎 🍏 🍐 🍑 🍒 🍓 🫐 🥝 🍅 🫒 🥥 🥑 🍆 🥔 🥕 🌽 🌶️ 🫑 🥒 🥬 🥦 🧄 🧅 🥜 🫘 🌰 🍞 🥐 🥖 🫓 🥨 🥯 🥞 🧇 🧀 🍖 🍗 🥩 🥓 🍔 🍟 🍕 🌭 🥪 🌮 🌯 🫔 🥙 🧆 🥚 🍳 🥘 🍲 🫕 🥣 🥗 🍿 🧈 🧂 🥫 🍱 🍘 🍙 🍚 🍛 🍜 🍝 🍠 🍢 🍣 🍤 🍥 🥮 🍡 🥟 🥠 🥡 🦀 🦞 🦐 🦑 🦪 🍦 🍧 🍨 🍩 🍪 🎂 🍰 🧁 🥧 🍫 🍬 🍭 🍮 🍯 🍼 🥛 ☕ 🫖 🍵 🍶 🍾 🍷 🍸 🍹 🍺 🍻 🥂 🥃 🫗 🥤 🧋 🧃 🧉 🧊 🥢 🍽️ 🍴 🥄 🔪 🫙 🏺",
      "⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸️ 🥌 🎿 🧗 🧗‍♂️ 🧗‍♀️ 🤺 🏇 ⛷️ 🏂 🏌️ 🏌️‍♂️ 🏌️‍♀️ 🏄 🏄‍♂️ 🏄‍♀️ 🚣 🚣‍♂️ 🚣‍♀️ 🏊 🏊‍♂️ 🏊‍♀️ ⛹️ ⛹️‍♂️ ⛹️‍♀️ 🏋️ 🏋️‍♂️ 🏋️‍♀️ 🚴 🚴‍♂️ 🚴‍♀️ 🚵 🚵‍♂️ 🚵‍♀️ 🤸 🤸‍♂️ 🤸‍♀️ 🤼 🤼‍♂️ 🤼‍♀️ 🤽 🤽‍♂️ 🤽‍♀️ 🤾 🤾‍♂️ 🤾‍♀️ 🤹 🤹‍♂️ 🤹‍♀️ 🧘 🧘‍♂️ 🧘‍♀️ 🏆 🥇 🥈 🥉 🏅 🎖️ 🏵️ 🎗️ 🎫 🎟️ 🎪 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🪘 🎷 🎺 🪗 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🎰 🧩 🎃 🎄 🎆 🎇 🧨 ✨ 🎈 🎉 🎊 🎋 🎍 🎎 🎏 🎐 🎑 🧧 🎀 🎁 🔫 🔮 🪄 🕹️ 🧸 🪅 🪩 🪆 ♠️ ♥️ ♦️ ♣️ 🃏 🀄 🎴 🖼️ 🧵 🪡 🧶 🪢",
      "🌍 🌎 🌏 🌐 🗺️ 🗾 🧭 🏔️ ⛰️ 🌋 🗻 🏕️ 🏖️ 🏜️ 🏝️ 🏞️ 🏟️ 🏛️ 🏗️ 🧱 🪨 🪵 🛖 🏘️ 🏚️ 🏠 🏡 🏢 🏣 🏤 🏥 🏦 🏨 🏩 🏪 🏫 🏬 🏭 🏯 🏰 💒 🗼 🗽 ⛪ 🕌 🛕 🕍 ⛩️ 🕋 ⛲ ⛺ 🌁 🌃 🏙️ 🌄 🌅 🌆 🌇 🌉 ♨️ 🎠 🛝 🎡 🎢 💈 🚂 🚃 🚄 🚅 🚆 🚇 🚈 🚉 🚊 🚝 🚞 🚋 🚌 🚍 🚎 🚐 🚑 🚒 🚓 🚔 🚕 🚖 🚗 🚘 🚙 🛻 🚚 🚛 🚜 🏎️ 🏍️ 🛵 🦽 🦼 🛺 🚲 🛴 🚏 🛣️ 🛤️ 🛢️ ⛽ 🛞 🚨 🚥 🚦 🛑 🚧 ⚓ 🛟 ⛵ 🛶 🚤 🛳️ ⛴️ 🛥️ 🚢 ✈️ 🛩️ 🛫 🛬 🪂 💺 🚁 🚟 🚠 🚡 🛰️ 🚀 🛸 🛎️ 🧳 ⌛ ⏳ ⌚ ⏰ ⏱️ ⏲️ 🕰️ 🕛 🕧 🕐 🕜 🕑 🕝 🕒 🕞 🕓 🕟 🕔 🕠 🕕 🕡 🕖 🕢 🕗 🕣 🕘 🕤 🕙 🕥 🕚 🕦 🌑 🌒 🌓 🌔 🌕 🌖 🌗 🌘 🌙 🌚 🌛 🌜 🌡️ ☀️ 🌝 🌞 🪐 ⭐ 🌟 🌠 🌌 ☁️ ⛅ ⛈️ 🌤️ 🌥️ 🌦️ 🌧️ 🌨️ 🌩️ 🌪️ 🌫️ 🌬️ 🌀 🌈 🌂 ☂️ ☔ ⛱️ ⚡ ❄️ ☃️ ⛄ ☄️ 🔥 💧 🌊",
      "👓 🕶️ 🥽 🥼 🦺 👔 👕 👖 🧣 🧤 🧥 🧦 👗 👘 🥻 🩱 🩲 🩳 👙 👚 👛 👜 👝 🛍️ 🎒 🩴 👞 👟 🥾 🥿 👠 👡 👢 👑 👒 🎩 🎓 🧢 🪖 ⛑️ 📿 💄 💍 💎 🔇 🔈 🔉 🔊 📢 📣 📯 🔔 🔕 🎵 🎶 🎙️ 🎚️ 🎛️ 📻 📱 📲 ☎️ 📞 📟 📠 🔋 🪫 🔌 💻 🖥️ 🖨️ ⌨️ 🖱️ 🖲️ 💽 💾 💿 📀 🧮 🎥 🎞️ 📽️ 📺 📷 📸 📹 📼 🔍 🔎 🕯️ 💡 🔦 🏮 🪔 📔 📕 📖 📗 📘 📙 📚 📓 📒 📃 📜 📄 📰 🗞️ 📑 🔖 🏷️ 💰 🪙 💴 💵 💶 💷 💸 💳 🧾 💹 ✉️ 📧 📨 📩 📤 📥 📦 📫 📪 📬 📭 📮 🗳️ ✏️ ✒️ 🖋️ 🖊️ 🖌️ 🖍️ 📝 💼 📁 📂 🗂️ 📅 📆 🗒️ 🗓️ 📇 📈 📉 📊 📋 📌 📍 📎 🖇️ 📏 📐 ✂️ 🗃️ 🗄️ 🗑️ 🔒 🔓 🔏 🔐 🔑 🗝️ 🔨 🪓 ⛏️ ⚒️ 🛠️ 🗡️ ⚔️ 💣 🛡️ 🪚 🔧 🪛 🔩 ⚙️ 🗜️ ⚖️ 🦯 🔗 ⛓️ 🪝 🧰 🧲 🪜 ⚗️ 🧪 🧫 🧬 🔬 🔭 📡 💉 🩸 💊 🩹 🩼 🩺 🩻 🚪 🛗 🪞 🪟 🛏️ 🛋️ 🪑 🚽 🪠 🚿 🛁 🪤 🪒 🧴 🧷 🧹 🧺 🧻 🪣 🧼 🫧 🪥 🧽 🧯 🛒 🚬 ⚰️ 🪦 ⚱️ 🧿 🪬 🗿 🪧 🪪",
      "🏧 🚮 🚰 ♿ 🚹 🚺 🚻 🚼 🚾 🛂 🛃 🛄 🛅 ⚠️ 🚸 ⛔ 🚫 🚳 🚭 🚯 🚱 🚷 📵 🔞 ☢️ ☣️ ⬆️ ↗️ ➡️ ↘️ ⬇️ ↙️ ⬅️ ↖️ ↕️ ↔️ ↩️ ↪️ ⤴️ ⤵️ 🔃 🔄 🔙 🔚 🔛 🔜 🔝 🛐 ⚛️ 🕉️ ✡️ ☸️ ☯️ ✝️ ☦️ ☪️ ☮️ 🕎 🔯 ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ ⛎ 🔀 🔁 🔂 ▶️ ⏩ ⏭️ ⏯️ ◀️ ⏪ ⏮️ 🔼 ⏫ 🔽 ⏬ ⏸️ ⏹️ ⏺️ ⏏️ 🎦 🔅 🔆 📶 📳 📴 ♀️ ♂️ ⚧️ ✖️ ➕ ➖ ➗ 🟰 ♾️ ‼️ ⁉️ ❓ ❔ ❕ ❗ 〰️ 💱 💲 ⚕️ ♻️ ⚜️ 🔱 📛 🔰 ⭕ ✅ ☑️ ✔️ ❌ ❎ ➰ ➿ 〽️ ✳️ ✴️ ❇️ ©️ ®️ ™️ #️⃣ *️⃣ 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🔠 🔡 🔢 🔣 🔤 🅰️ 🆎 🅱️ 🆑 🆒 🆓 ℹ️ 🆔 Ⓜ️ 🆕 🆖 🅾️ 🆗 🅿️ 🆘 🆙 🆚 🈁 🈂️ 🈷️ 🈶 🈯 🉐 🈹 🈚 🈲 🉑 🈸 🈴 🈳 ㊗️ ㊙️ 🈺 🈵 🔴 🟠 🟡 🟢 🔵 🟣 🟤 ⚫ ⚪ 🟥 🟧 🟨 🟩 🟦 🟪 🟫 ⬛ ⬜ ◼️ ◻️ ◾ ◽ ▪️ ▫️ 🔶 🔷 🔸 🔹 🔺 🔻 💠 🔘 🔳 🔲",
    ],
    EMF = "🏁 🚩 🎌 🏴 🏳️ 🏳️‍🌈 🏳️‍⚧️ 🏴‍☠️",
    EMFC =
      "ACADAEAFAGAIALAMAOAQARASATAUAWAXAZBABBBDBEBFBGBHBIBJBLBMBNBOBQBRBSBTBVBWBYBZCACCCDCFCGCHCICKCLCMCNCOCPCRCUCVCWCXCYCZDEDGDJDKDMDODZEAECEEEGEHERESETEUFIFJFKFMFOFRGAGBGDGEGFGGGHGIGLGMGNGPGQGRGSGTGUGWGYHKHMHNHRHTHUICIDIEILIMINIOIQIRISITJEJMJOJPKEKGKHKIKMKNKPKRKWKYKZLALBLCLILKLRLSLTLULVLYMAMCMDMEMFMGMHMKMLMMMNMOMPMQMRMSMTMUMVMWMXMYMZNANCNENFNGNINLNONPNRNUNZOMPAPEPFPGPHPKPLPMPNPRPSPTPWPYQARERORSRURWSASBSCSDSESGSHSISJSKSLSMSNSOSRSSSTSVSXSYSZTATCTDTFTGTHTJTKTLTMTNTOTRTTTVTWTZUAUGUMUNUSUYUZVAVCVEVGVIVNVUWFWSXKYEYTZAZMZW",
    EMF2 = "🏴󠁧󠁢󠁥󠁮󠁧󠁿 🏴󠁧󠁢󠁳󠁣󠁴󠁿 🏴󠁧󠁢󠁷󠁬󠁳󠁿",
    EMN = {
      uk: [
        "Часто використовувані",
        "Смайлики та люди",
        "Тварини та природа",
        "Їжа та напої",
        "Активність",
        "Подорожі та місця",
        "Об’єкти",
        "Символи",
        "Прапори",
      ],
      ru: [
        "Часто используемые",
        "Смайлики и люди",
        "Животные и природа",
        "Еда и напитки",
        "Активность",
        "Путешествия и места",
        "Объекты",
        "Символы",
        "Флаги",
      ],
      en: [
        "Frequently Used",
        "Smileys & People",
        "Animals & Nature",
        "Food & Drink",
        "Activity",
        "Travel & Places",
        "Objects",
        "Symbols",
        "Flags",
      ],
    },
    SPN = { uk: "пробіл", ru: "Пробел", en: "space" },
    RET = { uk: "Ввід", ru: "Ввод", en: "return" },
    ABC = { uk: "АБВ", ru: "АБВ", en: "ABC" },
    LANGS = ["uk", "ru", "en"],
    SR = window.SpeechRecognition || window.webkitSpeechRecognition,
    SRL = { uk: "uk-UA", ru: "ru-RU", en: "en-US" };
  let p = (() => {
      try {
        const P = localStorage.getItem("tb_kbl");
        if (LAY[P]) return P;
      } catch {}
      return LAY[Q] ? Q : "uk";
    })(),
    d = null,
    u = null,
    h = null,
    m = 0,
    ly = 0,
    b = null,
    pr = null,
    pop = null,
    lastSp = 0,
    rec = null,
    recTxt = "",
    hint = "",
    emR = null,
    EMA = null,
    ESL = 0,
    ES = null,
    EI = 0,
    EC = 0;
  const v = () => [...((u && u.closest(".panel")) || document).querySelectorAll("input,textarea")].filter(C => kindOf(C) && C.offsetParent),
    kbM = () =>
      u
        ? [...(u.closest(".panel") || document).querySelectorAll("[data-kbmain]")].find(
            B => !B.disabled && !B.closest("[hidden]") && (!B.dataset.kbmain || (!!u.id && B.dataset.kbmain.split(" ").includes(u.id))),
          ) || null
        : null,
    lbl = P => {
      const C = P.id && document.querySelector('label[for="' + P.id + '"]'),
        T = P.closest("label"),
        O = T && T.querySelector(".flabel"),
        X = P.parentElement && P.parentElement.querySelector(".flabel");
      return (C && C.textContent) || (O && O.textContent) || (X && X.textContent) || P.getAttribute("aria-label") || P.placeholder || "";
    },
    M = (P, C, T, F) =>
      '<button tabindex="-1" data-k="' +
      y(P) +
      '"' +
      (T ? ' class="' + T + '"' : "") +
      (F ? ' style="flex:' + F + ' 1 0"' : "") +
      ">" +
      C +
      "</button>",
    GAP = F => '<i class="kgap" style="flex:' + F + ' 1 0"></i>',
    IC = {
      sh: F =>
        '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6 3.2 12.8h4.7v7.4h8.2v-7.4h4.7z" fill="' +
        (F ? "currentColor" : "none") +
        '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
        (F === 2 ? '<path d="M7.9 22.4h8.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' : "") +
        "</svg>",
      bs: '<svg width="26" height="20" viewBox="0 0 28 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M9 2.5h15.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H9L1.8 11z"/><path d="m13 7 7 8m0-8-7 8" stroke-linecap="round"/></svg>',
      emo: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9.6"/><circle cx="8.9" cy="9.8" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.1" cy="9.8" r="1.1" fill="currentColor" stroke="none"/><path d="M7.6 14a5 5 0 0 0 8.8 0" stroke-linecap="round"/></svg>',
      gl: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.2" ry="9.6"/><path d="M2.4 12h19.2M3.9 7h16.2M3.9 17h16.2"/></svg>',
      mic: '<svg width="22" height="26" viewBox="0 0 22 26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="7" y="1.5" width="8" height="14" rx="4"/><path d="M3 12a8 8 0 0 0 16 0M11 20v4.5"/></svg>',
    };
  const ECI = [
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/><path d="M8 14.2a4.6 4.6 0 0 0 8 0"/>',
    '<circle cx="6.6" cy="6.8" r="2.4"/><circle cx="17.4" cy="6.8" r="2.4"/><circle cx="12" cy="13.2" r="7.2"/><path d="M10.4 15.4h3.2M12 15.4v1.6"/><circle cx="9.3" cy="12" r=".8" fill="currentColor"/><circle cx="14.7" cy="12" r=".8" fill="currentColor"/>',
    '<path d="M4 10.5a8 6 0 0 1 16 0z"/><path d="M3.5 13.7h17"/><path d="M4.5 16.6h15v1.4a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.8 5.6c3 3.4 3 9.4 0 12.8M18.2 5.6c-3 3.4-3 9.4 0 12.8"/>',
    '<path d="M3.5 16.5v-4l2.2-5.2a1.5 1.5 0 0 1 1.4-.9h9.8a1.5 1.5 0 0 1 1.4.9l2.2 5.2v4z"/><path d="M3.5 12.3h17"/><circle cx="7.5" cy="16.8" r="1.7"/><circle cx="16.5" cy="16.8" r="1.7"/>',
    '<path d="M9.3 17.5h5.4M10.2 20.5h3.6M12 3a6 6 0 0 0-3.6 10.8c.7.6 1 1.3 1 2.1v.6h5.2v-.6c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3z"/>',
    '<path d="M6 4.5v8.3a2 2 0 1 1-1.4-1.9M6 4.5l4-1.2v7.5a2 2 0 1 1-1.4-1.9"/><path d="M14.5 13.5l6 6M20.5 13.5l-6 6"/><path d="M13.6 4.6h7M13.6 8.2h7"/>',
    '<path d="M5.5 21V3.8M5.5 4.4h12.3l-2.4 4.3 2.4 4.3H5.5"/>',
  ].map(
    P =>
      '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      P +
      "</svg>",
  );
  /* emoji panel like iOS (owner 11.12): categories in iOS order, horizontal scroll, recent list, skin tones per emoji */
  const EmK = e => e.replace(/[\u{1F3FB}-\u{1F3FF}\uFE0F]/gu, ""),
    EmOk = e => /\p{Emoji_Modifier_Base}/u.test(e) && !/^[\u{1F46F}\u{1F93C}\u{1F46A}]|\u200d[\u{1F466}\u{1F467}]/u.test(e),
    EmTo = (e, i) => (i > 0 && i < 6 ? e.replace(/(\p{Emoji_Modifier_Base})\uFE0F?/gu, "$1" + String.fromCodePoint(127994 + i)) : e),
    EmJ = (k, dv) => {
      try {
        const v = JSON.parse(localStorage.getItem(k));
        return v && typeof v == "object" ? v : dv;
      } catch {
        return dv;
      }
    },
    EmT = () => EmJ("tb_emt", {}),
    EmS = e => {
      const t = EmT()[EmK(e)];
      return EmOk(e) ? EmTo(e, +t || 0) : e;
    },
    EmAll = () =>
      EMA ||
      (EMA = [
        null,
        ...EMC.map(x => x.split(" ")),
        EMF.split(" ").concat(
          EMFC.match(/../g).map(c => String.fromCodePoint(...[...c].map(x => x.charCodeAt(0) + 127397))),
          EMF2.split(" "),
        ),
      ]),
    EmRc = () => {
      const r = EmJ("tb_emr", []);
      return Array.isArray(r) ? r.filter(x => typeof x == "string" && x.length < 40) : [];
    },
    EmAdd = e => {
      try {
        localStorage.setItem("tb_emr", JSON.stringify([e, ...EmRc().filter(x => x !== e)].slice(0, 32)));
      } catch {}
    },
    EmB = e => {
      const c = EmS(e);
      return '<button tabindex="-1" data-k="c:' + y(c) + '"' + (EmOk(e) ? ' data-e="' + y(e) + '"' : "") + ">" + c + "</button>";
    },
    EmLb = i => (EMN[Q] || EMN.uk)[i];
  function EsUpd() {
    const sc = d && d.querySelector(".kesc");
    if (!sc) return;
    const x = sc.scrollLeft + 24,
      S = sc.querySelectorAll(".kesec");
    let c = 0;
    S.forEach((s, i) => {
      s.offsetLeft <= x && (c = i);
    });
    sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 2 && (c = S.length - 1);
    if (c === EC && d._ec === c) return;
    EC = c;
    d._ec = c;
    const l = d.querySelector(".kelb");
    l && (l.textContent = EmLb(c));
    d.querySelectorAll(".kecat [data-k^='ecat:']").forEach((b, i) => b.classList.toggle("kon", i === c));
  }
  function EsIn(sc, v) {
    cancelAnimationFrame(EI);
    let t = performance.now();
    const f = n => {
      const dt = Math.min(40, n - t);
      t = n;
      const o = sc.scrollLeft;
      sc.scrollLeft = o + v * dt;
      v *= Math.pow(0.9965, dt);
      ESL = sc.scrollLeft;
      EsUpd();
      EI = Math.abs(v) > 0.03 && sc.isConnected && sc.scrollLeft !== o ? requestAnimationFrame(f) : 0;
    };
    EI = requestAnimationFrame(f);
  }
  const cap = c => (m && ly === 0 ? c.toUpperCase() : c);
  function _() {
    if (!d) return;
    const P = u && im(u) === "decimal",
      C = v(),
      T = C.indexOf(u),
      O = C.length,
      X = Tt =>
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
        Tt +
        '"/></svg>';
    const L0 = rec ? "🎙 " + (recTxt || a("Говорите…")) : hint || (u ? lbl(u).trim() : ""),
      KM = kbM();
    document.documentElement.classList.toggle("kbmain", !!KM);
    let Ct =
      '<div class="kbar"><div class="knav' +
      (O > 1 ? "" : " kone") +
      '"><button data-k="prev" aria-label="prev"' +
      (T <= 0 ? " disabled" : "") +
      ">" +
      X("M15 5l-7 7 7 7") +
      '</button><button data-k="next" aria-label="next"' +
      (T < 0 || T >= O - 1 ? " disabled" : "") +
      ">" +
      X("M9 5l7 7-7 7") +
      '</button></div><span class="klbl' +
      (rec ? " krec" : "") +
      '"><b>' +
      y(L0) +
      "</b>" +
      (!rec && !hint && O > 1 && T >= 0 ? "<i>" + (T + 1) + " / " + O + "</i>" : "") +
      '</span><button class="kdone' +
      (KM ? " kmain" : "") +
      '" data-k="' +
      (KM ? "main" : "done") +
      '">' +
      (KM ? y(KM.dataset.kbl || KM.textContent.trim()) : a("Готово")) +
      "</button></div>";
    if (h === "num")
      Ct +=
        '<div class="kgrid">' +
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "dot", "0", "bs"]
          .map(Tt =>
            M(
              Tt,
              Tt === "bs" ? "⌫" : Tt === "dot" ? "," : Tt,
              (Tt === "dot" || Tt === "bs" ? "kfn" : "") + (Tt === "dot" && !P ? " khid" : ""),
            ),
          )
          .join("") +
        "</div>";
    else {
      const ch = c => M("c:" + c, y(cap(c)));
      let rows = [];
      if (ly === 3) {
        emR || (emR = [...new Set([...EmRc(), ...EMO])].slice(0, 32));
        const A = EmAll();
        A[0] = emR;
        Ct +=
          '<div class="ktxt kemw"><div class="kelb">' +
          y(EmLb(EC)) +
          '</div><div class="kesc"><div class="kein">' +
          A.map((l, i) => '<div class="kesec" data-c="' + i + '">' + l.map(EmB).join("") + "</div>").join("") +
          '</div></div><div class="kecat">' +
          M("abc", ABC[p], "kfn kabc") +
          ECI.map((c, i) => M("ecat:" + i, c, "kei" + (i === EC ? " kon" : ""))).join("") +
          M("bs", IC.bs, "kfn kebs") +
          "</div>";
      } else {
        if (ly === 0) {
          const L = LAY[p],
            w = L[1].length < L[0].length;
          rows = [
            L[0].map(ch).join(""),
            (w ? GAP(0.5) : "") + L[1].map(ch).join("") + (w ? GAP(0.5) : ""),
            M("shift", IC.sh(m), "kfn ksh" + (m ? " kon2" : ""), p === "en" ? 1.4 : 1.2) +
              (p === "en" ? GAP(0.2) : "") +
              L[2].map(ch).join("") +
              (p === "en" ? GAP(0.2) : "") +
              M("bs", IC.bs, "kfn", p === "en" ? 1.4 : 1.2),
          ];
        } else {
          const n = ly === 1;
          rows = [
            (n ? N1 : S1).map(ch).join(""),
            (n ? ["-", "/", ":", ";", "(", ")", CUR[p], "&", "@", '"'] : S2).map(ch).join(""),
            M(n ? "sym2" : "sym1", n ? "#+=" : "123", "kfn", 1.45) +
              GAP(0.25) +
              P3.map(c => M("c:" + c, y(c), "", 1.45)).join("") +
              GAP(0.25) +
              M("bs", IC.bs, "kfn", 1.45),
          ];
        }
        const isTa = u && u.tagName === "TEXTAREA" && !u.classList.contains("nmf");
        Ct +=
          '<div class="ktxt">' +
          rows.map(r => '<div class="krow">' + r + "</div>").join("") +
          '<div class="krow">' +
          M(ly === 0 ? "sym1" : "abc", ly === 0 ? "123" : ABC[p], "kfn", 1.25) +
          M("emoji", IC.emo, "kfn", 1.25) +
          M("sp", SPN[p], "kspace", 4.9) +
          M("ent", RET[p], "kfn kret" + (isTa ? "" : " kent"), 2.55) +
          "</div>";
      }
      Ct +=
        '<div class="kbot">' +
        M("lang", IC.gl + "<span>" + p.toUpperCase() + "</span>", "kglb") +
        M("mic", IC.mic, "kmic" + (rec ? " kon2" : "")) +
        "</div></div>";
    }
    /* no field label and no «N / M» counter (owner 11.12): the middle of the bar is the QuickType strip; hint/recording lines stay */
    rec ||
      hint ||
      (Ct = Ct.replace(/<span class="klbl">[\s\S]*?<\/span>/, '<div class="ksug">' + (h === "txt" && ly !== 3 ? SgH() : "") + "</div>"));
    ((d.innerHTML = Ct), d.classList.toggle("ktext", h === "txt"));
    d._ec = -1;
    SgFit();
    if (h === "txt") {
      const kt = d.querySelector(".ktxt");
      if (ly === 3) {
        const sc = d.querySelector(".kesc");
        if (sc) {
          d._lh && kt && (sc.style.height = Math.max(120, sc.offsetHeight + d._lh - kt.offsetHeight) + "px");
          sc.scrollLeft = ESL;
        }
        EsUpd();
      } else kt && (d._lh = kt.offsetHeight);
    }
    const H = d.offsetHeight;
    H && d.classList.contains("on") && document.documentElement.style.setProperty("--kb", H + "px");
  }
  function popAt(B, t) {
    if (!pop) {
      pop = document.createElement("div");
      pop.id = "mkpop";
      document.body.appendChild(pop);
    }
    const r = B.getBoundingClientRect();
    pop.className = "";
    pop.innerHTML = "<b>" + y(t) + "</b>";
    pop.style.cssText = "left:" + (r.left + r.width / 2) + "px;top:" + r.top + "px;min-width:" + (r.width + 16) + "px";
    pop.hidden = !1;
  }
  function popAlts(B, list, ai) {
    const r = B.getBoundingClientRect();
    if (!pop) {
      pop = document.createElement("div");
      pop.id = "mkpop";
      document.body.appendChild(pop);
    }
    pop.className = "kalts" + (ly === 3 ? " kemt" : "");
    pr.alts = list;
    pr.ai = ai != null ? ai : list.length > 1 ? 1 : 0;
    pop.innerHTML = list.map((c, i) => "<span" + (i === pr.ai ? ' class="sel"' : "") + ">" + y(c) + "</span>").join("");
    pop.hidden = !1;
    pop.style.cssText = "left:0;top:0";
    const w = pop.offsetWidth;
    let x = r.left + r.width / 2 - 22;
    x = Math.min(Math.max(4, x), innerWidth - w - 4);
    pop.style.cssText = "left:" + x + "px;top:" + (r.top - 6) + "px";
  }
  function popOff() {
    pop && (pop.hidden = !0);
  }
  function j() {
    ((d = document.createElement("div")), (d.id = "mkp"), d.setAttribute("aria-hidden", "true"), document.body.appendChild(d));
    const P = () => {
      b && (clearTimeout(b.t), clearInterval(b.i), (b = null));
    };
    d.addEventListener("pointerdown", C => {
      C.mkpIn = 1;
      const T = C.target.closest(".kbar");
      d._sw = T && !C.target.closest("button") ? { x: C.clientX, y: C.clientY } : null;
      const O = C.target.closest("button");
      if (ly === 3 && h === "txt" && C.target.closest(".kesc")) {
        cancelAnimationFrame(EI);
        EI = 0;
        ES = { id: C.pointerId, x0: C.clientX, x: C.clientX, t: performance.now(), v: 0, mv: 0, sc: C.target.closest(".kesc") };
      }
      if ((C.preventDefault(), !O || !u || O.disabled)) return;
      const X = O.dataset.k;
      if (pr && !pr.long) {
        const q = pr;
        pr = null;
        clearTimeout(q.t);
        commit(q);
      }
      k("light");
      if (h === "txt" && (X.startsWith("c:") || X === "sp" || X === "lang")) {
        pr = { k: X, b: O, id: C.pointerId, x: C.clientX, y: C.clientY, long: !1 };
        O.classList.add("kdn");
        if (X === "sp") {
          pr.t = setTimeout(() => {
            pr && pr.k === "sp" && !pr.track && TpGo(pr);
          }, 380);
          return;
        }
        if (X === "lang") {
          pr.t = setTimeout(() => {
            pr && pr.k === "lang" && ((pr.long = !0), (pr.sys = !0));
          }, 600);
          return;
        }
        const c = X.slice(2);
        ly !== 3 && popAt(O, cap(c));
        const al = ly === 0 ? ALT[p][c] : ly < 3 ? SYMALT[c] : null;
        al &&
          (pr.t = setTimeout(() => {
            pr && pr.b === O && ((pr.long = !0), popAlts(O, [c].concat(al).map(cap)));
          }, 380));
        const te = ly === 3 && O.dataset.e;
        te &&
          ((pr.e = te),
          (pr.t = setTimeout(() => {
            pr &&
              pr.b === O &&
              !(ES && ES.mv) &&
              ((pr.long = !0),
              k("light"),
              popAlts(
                O,
                [0, 1, 2, 3, 4, 5].map(i => EmTo(te, i)),
                +EmT()[EmK(te)] || 0,
              ));
          }, 420)));
        return;
      }
      (X.startsWith("sg:") ? SgGo(X.slice(3)) : L(X),
        X === "bs" &&
          (P(),
          (b = {
            f: u,
            t: setTimeout(() => {
              b &&
                (b.i = setInterval(() => {
                  /* 21.12: stop when the field is empty, another field or the keyboard closed */ b &&
                  u === b.f &&
                  u &&
                  u.value &&
                  d.classList.contains("on")
                    ? L("bs")
                    : P();
                }, 75));
            }, 420),
          })));
    });
    /* bug 21.12 (owner: «комментарий после вставки иногда стирается самим приложением»): holding ⌫ to an empty field re-draws the keyboard (capital letters), the pressed key leaves the page, and on iPhone its pointerup never reaches #mkp — the ⌫ repeat ran on and erased a pasted comment. Any pointer/touch end anywhere stops it */
    ["pointerup", "pointercancel", "pointerleave"].forEach(C => d.addEventListener(C, P));
    ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach(C => document.addEventListener(C, P, !0));
    addEventListener("blur", P);
    document.addEventListener("visibilitychange", P);
    document.addEventListener("paste", P, !0);
    d.addEventListener("pointerup", C => {
      const T = d._sw;
      if (((d._sw = null), !T || !u)) return;
      const O = C.clientX - T.x,
        X = C.clientY - T.y;
      Math.abs(O) > 28 && Math.abs(O) > Math.abs(X) * 1.2
        ? (L(O < 0 ? "next" : "prev"), k("light"))
        : Math.abs(O) < 8 && Math.abs(X) < 8 && (L("next"), k("light"));
    });
    document.addEventListener(
      "pointermove",
      C => {
        if (ES && C.pointerId === ES.id && !(pr && pr.alts)) {
          if (!ES.mv && Math.abs(C.clientX - ES.x0) > 8) {
            ES.mv = 1;
            ES.x = C.clientX;
            ES.t = performance.now();
            if (pr && pr.k.startsWith("c:")) {
              clearTimeout(pr.t);
              pr.b.classList.remove("kdn");
              pr = null;
            }
          }
          if (ES.mv) {
            const n = performance.now(),
              dx = C.clientX - ES.x,
              dt = Math.max(1, n - ES.t);
            ES.sc.scrollLeft -= dx;
            ES.v = 0.7 * (-dx / dt) + 0.3 * ES.v;
            ES.x = C.clientX;
            ES.t = n;
            ESL = ES.sc.scrollLeft;
            EsUpd();
          }
          return;
        }
        if (!pr || C.pointerId !== pr.id) return;
        if (pr.k === "sp" && !pr.track && Math.hypot(C.clientX - pr.x, C.clientY - pr.y) > 18) {
          clearTimeout(pr.t);
          TpGo(pr, C);
        }
        if (pr.track) {
          TpMv(pr, C);
          return;
        }
        if (pr.alts) {
          const sp = [...pop.querySelectorAll("span")];
          let bi = pr.ai;
          sp.forEach((s, i) => {
            const r = s.getBoundingClientRect();
            C.clientX >= r.left - 6 && C.clientX <= r.right + 6 && (bi = i);
          });
          bi !== pr.ai && ((pr.ai = bi), sp.forEach((s, i) => s.classList.toggle("sel", i === bi)));
          return;
        }
        if (!pr.k.startsWith("c:") || ly === 3) return;
        const t = document.elementFromPoint(C.clientX, C.clientY),
          B = t && t.closest && t.closest("#mkp button[data-k^='c:']");
        B &&
          B !== pr.b &&
          (pr.b.classList.remove("kdn"),
          clearTimeout(pr.t),
          (pr.b = B),
          (pr.k = B.dataset.k),
          B.classList.add("kdn"),
          ly !== 3 && popAt(B, cap(pr.k.slice(2))));
      },
      { passive: !0 },
    );
    const up = C => {
      if (!pr || C.pointerId !== pr.id) return;
      const q = pr;
      pr = null;
      clearTimeout(q.t);
      q.b.classList.remove("kdn");
      d.classList.remove("ktrack");
      if (C.type === "pointercancel" && !q.alts) {
        popOff();
        q.track && TpEnd();
        return;
      }
      commit(q);
    };
    (document.addEventListener("pointerup", up), document.addEventListener("pointercancel", up));
    const esUp = C => {
      const q = ES;
      if (!q || C.pointerId !== q.id) return;
      ES = null;
      q.mv && performance.now() - q.t < 90 && Math.abs(q.v) > 0.05 && EsIn(q.sc, Math.max(-4, Math.min(4, q.v)));
    };
    (document.addEventListener("pointerup", esUp), document.addEventListener("pointercancel", esUp));
    d.addEventListener(
      "wheel",
      C => {
        const sc = C.target.closest && C.target.closest(".kesc");
        if (!sc) return;
        C.preventDefault();
        sc.scrollLeft += C.deltaX || C.deltaY;
        ESL = sc.scrollLeft;
        EsUpd();
      },
      { passive: !1 },
    );
    (d.addEventListener("mousedown", C => C.preventDefault()),
      d.addEventListener("contextmenu", C => C.preventDefault()),
      d.addEventListener(
        "touchstart",
        C => {
          C.preventDefault();
        },
        { passive: !1 },
      ));
  }
  function commit(q) {
    popOff();
    if (!u) return;
    if (q.track) {
      TpEnd();
      return;
    }
    if (q.k === "lang") {
      if (q.sys) {
        sysKb();
        return;
      }
      L("lang");
      return;
    }
    if (q.k === "sp") {
      const now = Date.now(),
        t = u.value || "",
        s = u.selectionStart == null ? t.length : u.selectionStart;
      if (now - lastSp < 550 && /[\p{L}\d] $/u.test(t.slice(0, s)) && u.selectionStart === u.selectionEnd) {
        u.setSelectionRange(s - 1, s);
        U(u, ". ");
        lastSp = 0;
        J();
        return;
      }
      if (AcFix(" ")) {
        lastSp = now;
        J();
        return;
      }
      lastSp = now;
      L("sp");
      return;
    }
    const c = q.alts ? q.alts[q.ai] : cap(q.k.slice(2));
    if (ly === 3) {
      const e = q.e || c;
      if (q.e && q.alts) {
        const T = EmT();
        T[EmK(e)] = q.ai;
        try {
          localStorage.setItem("tb_emt", JSON.stringify(T));
        } catch {}
        d &&
          d.querySelectorAll("button[data-e]").forEach(b => {
            b.dataset.e === e && ((b.dataset.k = "c:" + c), (b.textContent = c));
          });
      }
      U(u, c) && EmAdd(e);
      return;
    }
    if (/^[.,!?;:]$/.test(c) && AcFix(c)) {
      J();
      return;
    }
    U(u, c) && (m === 1 && ly === 0 && ((m = 0), _()), ly > 0 && ly < 3 && c === "'" && ((ly = 0), _()));
  }
  /* caret map of a textarea (owner 11.12): one mirror with the WHOLE text (the old mirror had only the text before the caret, so a word that
   wraps to the next line was drawn on the previous one) → for every offset the caret point in the field's padding box + line index */
  let TLc = null;
  function TaL(P) {
    const cs = getComputedStyle(P),
      v = P.value || "",
      f = k => parseFloat(cs[k]) || 0,
      pl = f("paddingLeft"),
      pt = f("paddingTop"),
      cw = Math.max(1, P.clientWidth - pl - f("paddingRight")),
      sig =
        v +
        "\u0001" +
        cw +
        "|" +
        cs.font +
        "|" +
        cs.letterSpacing +
        "|" +
        cs.wordSpacing +
        "|" +
        cs.lineHeight +
        "|" +
        pl +
        "|" +
        pt +
        "|" +
        cs.textAlign;
    if (TLc && TLc.P === P && TLc.sig === sig) return TLc;
    CMr || ((CMr = document.createElement("div")), CMr.setAttribute("aria-hidden", "true"), document.body.appendChild(CMr));
    const st = CMr.style;
    [
      "fontFamily",
      "fontSize",
      "fontWeight",
      "fontStyle",
      "fontStretch",
      "fontVariant",
      "fontFeatureSettings",
      "fontKerning",
      "letterSpacing",
      "lineHeight",
      "textTransform",
      "wordSpacing",
      "textIndent",
      "wordBreak",
      "tabSize",
      "textAlign",
      "direction",
      "hyphens",
    ].forEach(k => {
      try {
        st[k] = cs[k];
      } catch {}
    });
    st.position = "absolute";
    st.visibility = "hidden";
    st.left = "-9999px";
    st.top = "0";
    st.whiteSpace = "pre-wrap";
    st.overflowWrap = cs.overflowWrap && cs.overflowWrap !== "normal" ? cs.overflowWrap : "break-word";
    st.boxSizing = "content-box";
    st.border = "0";
    st.margin = "0";
    st.padding = pt + "px 0 0 " + pl + "px";
    st.width = cw + "px";
    st.height = "auto";
    st.overflow = "hidden";
    CMr.textContent = "x";
    const lh = Math.max(8, CMr.offsetHeight - pt) || f("fontSize") * 1.3;
    CMr.textContent = v;
    const tn = CMr.firstChild,
      R = document.createRange(),
      mr = CMr.getBoundingClientRect(),
      n = v.length,
      X = new Array(n + 1),
      Y = new Array(n + 1);
    /* 21.12 (owner: «курсор не перемещается в начало строки» with the space trackpad): on iPhone (WebKit) the range of the first character of a wrapped line also has an empty rect at the end of the line above, listed first — the line start then belonged to the line above and the caret stopped after the first letter. Take the character's own (non-empty) rect */
    const rc = (a, b) => {
      R.setStart(tn, a);
      R.setEnd(tn, b);
      const L = R.getClientRects();
      for (const r of L) if (r.width > 0) return r;
      return L.length ? L[L.length - 1] : R.getBoundingClientRect();
    };
    for (let i = 0; i <= n; i++) {
      if (i < n && v[i] !== "\n") {
        const c = v.codePointAt(i) > 65535 ? 2 : 1,
          r = rc(i, i + c);
        X[i] = r.left - mr.left;
        Y[i] = (r.top + r.bottom) / 2 - mr.top;
        if (c === 2 && i + 1 < n) {
          X[i + 1] = X[i];
          Y[i + 1] = Y[i];
          i++;
        }
        continue;
      }
      if (i > 0 && v[i - 1] !== "\n") {
        let a = i - 1;
        a > 0 && /[\uDC00-\uDFFF]/.test(v[a]) && a--;
        const L = (R.setStart(tn, a), R.setEnd(tn, i), R.getClientRects()),
          r = L.length ? L[L.length - 1] : R.getBoundingClientRect();
        X[i] = r.right - mr.left;
        Y[i] = (r.top + r.bottom) / 2 - mr.top;
        continue;
      }
      X[i] = pl;
      Y[i] = i > 0 ? Y[i - 1] + lh : pt + lh / 2;
    }
    const ln = Y.map(y => Math.max(0, Math.round((y - pt - lh / 2) / lh)));
    return (TLc = { P, sig, X, Y, ln, lh, pt, pl, cw, n });
  }
  /* point (client coords) → offset: nearest line, then the nearest caret position on it */
  function TaHit(P, cx, cy) {
    const r = P.getBoundingClientRect(),
      cs = getComputedStyle(P),
      bl = parseFloat(cs.borderLeftWidth) || 0,
      bt = parseFloat(cs.borderTopWidth) || 0;
    if (P.tagName === "TEXTAREA") {
      const L = TaL(P),
        x = cx - r.left - bl + P.scrollLeft,
        y = cy - r.top - bt + P.scrollTop,
        mx = L.ln[L.n] || 0,
        l = Math.max(0, Math.min(mx, Math.round((y - L.pt - L.lh / 2) / L.lh)));
      let b = -1,
        bd = 1e9;
      for (let i = 0; i <= L.n; i++) {
        if (L.ln[i] !== l) continue;
        const d = Math.abs(L.X[i] - x);
        d < bd && ((bd = d), (b = i));
      }
      return b < 0 ? L.n : b;
    }
    const v = P.value || "";
    let b = 0,
      bd = 1e9;
    for (let i = 0; i <= v.length; i++) {
      if (/[\uDC00-\uDFFF]/.test(v[i] || "")) continue;
      const p = CarPos(P, i).x,
        d = Math.abs(p - cx);
      d < bd && ((bd = d), (b = i));
    }
    return b;
  }
  /* keep the caret line visible: inside a scrolling textarea and above the Million keyboard */
  function CarVis(P) {
    try {
      const c = CarPos(P),
        r = P.getBoundingClientRect();
      if (P.tagName === "TEXTAREA" && P.scrollHeight > P.clientHeight + 2) {
        c.y < r.top + 4 ? (P.scrollTop -= r.top + 4 - c.y) : c.y + c.h > r.bottom - 4 && (P.scrollTop += c.y + c.h - r.bottom + 4);
      }
      const kb = d && d.classList.contains("on") ? d.getBoundingClientRect().top : innerHeight,
        c2 = CarPos(P),
        dy = c2.y + c2.h > kb - 12 ? c2.y + c2.h - kb + 28 : c2.y < 60 ? c2.y - 80 : 0;
      if (dy) {
        const pn = P.closest(".panel"),
          sh = document.getElementById("sheet");
        pn && sh && !sh.hidden ? pn.scrollBy(0, dy) : window.scrollBy(0, dy);
      }
    } catch {}
  }
  /* trackpad (owner 11.12): hold the space bar and slide — the caret follows the finger in two dimensions like a mouse pointer,
   the target is computed from the START point + the whole move (not step by step), so it never drifts back; it stays where the finger is lifted */
  let TpS = null;
  function TpGo(q, C) {
    const P = u;
    if (!P) return;
    const c = CarPos(P),
      r = P.getBoundingClientRect();
    q.track = !0;
    q.long = !0;
    q.rx = c.x - r.left + P.scrollLeft;
    q.ry = c.y + c.h / 2 - r.top + P.scrollTop;
    q.x0 = C ? C.clientX : q.x;
    q.y0 = C ? C.clientY : q.y;
    d.classList.add("ktrack");
    CEl && CEl.classList.add("hold");
    k("light");
  }
  function TpMv(q, C) {
    const P = u;
    if (!P) return;
    const r = P.getBoundingClientRect(),
      KX = 1.15,
      KY = 1,
      ox = r.left - P.scrollLeft,
      oy = r.top - P.scrollTop;
    let x = ox + q.rx + (C.clientX - q.x0) * KX,
      y = oy + q.ry + (C.clientY - q.y0) * KY;
    if (P.tagName === "TEXTAREA") {
      const L = TaL(P),
        cs = getComputedStyle(P),
        bt = parseFloat(cs.borderTopWidth) || 0,
        top = oy + bt + L.pt,
        mx = L.ln[L.n] || 0,
        lo = top + L.lh * 0.1,
        hi = top + L.lh * (mx + 0.9);
      y < lo ? ((q.y0 += (y - lo) / KY), (y = lo)) : y > hi && ((q.y0 += (y - hi) / KY), (y = hi));
    } else y = r.top + r.height / 2;
    const xl = r.left - 2,
      xr = r.right + 2;
    x < xl ? ((q.x0 += (x - xl) / KX), (x = xl)) : x > xr && ((q.x0 += (x - xr) / KX), (x = xr));
    const n = TaHit(P, x, y);
    if (n !== P.selectionStart || n !== P.selectionEnd) {
      SA(P, 0);
      try {
        P.setSelectionRange(n, n);
      } catch {}
      P.tagName === "INPUT" ? MkScr(P) : CarVis(P);
      TpS = { P, n, t: Date.now() };
      CarGo();
    }
  }
  function TpEnd() {
    const s = TpS;
    if (!s || !s.P.isConnected) return;
    s.t = Date.now();
    const f = () => {
      if (TpS !== s || Date.now() - s.t > 600) return;
      document.activeElement === s.P && (s.P.selectionStart !== s.n || s.P.selectionEnd !== s.n) && s.P.setSelectionRange(s.n, s.n);
    };
    f();
    requestAnimationFrame(f);
    setTimeout(f, 60);
    setTimeout(f, 250);
    SgUpd();
  }
  /* QuickType like iOS (owner 11.12): a strip of 3 suggestions in the bar above the keys — the typed word «in quotes», the correction (highlighted,
   applied by space or punctuation) and completions. Dictionaries kbd/<lang>.txt (~25 000 words by frequency, OpenSubtitles 2018 via
   FrequencyWords, CC BY-SA 4.0 + words of the app texts, tools/kbdict-build.js) are loaded on the first text field. Never corrected:
   exercise names of the catalog, words with digits around, capitals inside a word, words the person kept (tb_kbw). */
  const AcD = {},
    AcV = "1",
    AcFo = w => w.toLowerCase().replace(/ё/g, "е").replace(/[’ʼ`]/g, "'");
  let AcPr = null,
    AcLast = null,
    SgQ = 0,
    SgCur = null;
  function AcLd(l) {
    if (AcD[l]) return;
    AcD[l] = { st: 1 };
    fetch(new URL("kbd/" + l + ".txt?v=" + AcV, location.href).href)
      .then(r => (r.ok ? r.text() : Promise.reject(r.status)))
      .then(t => {
        const w = t
          .split("\n")
          .map(x => x.trim())
          .filter(Boolean);
        if (w.length < 100 || /[<>]/.test(w[0])) throw 0;
        const f = w.map(AcFo),
          m = new Map();
        f.forEach((x, i) => m.has(x) || m.set(x, i));
        AcD[l] = { st: 2, w, f, m };
        SgUpd();
      })
      .catch(() => {
        AcD[l] = { st: 3 };
        setTimeout(() => {
          AcD[l] && AcD[l].st === 3 && delete AcD[l];
        }, 6e4);
      });
  }
  function AcLn(w) {
    return /[a-z]/i.test(w)
      ? "en"
      : /[ієїґ]/i.test(w)
        ? "uk"
        : /[ыэъё]/i.test(w)
          ? "ru"
          : p === "ru" || p === "uk"
            ? p
            : Q === "ru"
              ? "ru"
              : "uk";
  }
  function AcPro() {
    if (AcPr && AcPr.t > Date.now() - 3e4) return AcPr.s;
    const s = new Set();
    const add = n =>
      String(n || "")
        .split(/[^\p{L}'’]+/u)
        .forEach(x => x.length > 1 && s.add(AcFo(x)));
    try {
      typeof o != "undefined" && o && Array.isArray(o.ex) && o.ex.forEach(add);
    } catch {}
    try {
      typeof xs != "undefined" && xs && Object.values(xs).forEach(v => Array.isArray(v) && v.forEach(add));
    } catch {}
    try {
      (JSON.parse(localStorage.getItem("tb_kbw")) || []).forEach(x => s.add(AcFo(String(x))));
    } catch {}
    AcPr = { t: Date.now(), s };
    return s;
  }
  function AcLrn(w) {
    try {
      const a = JSON.parse(localStorage.getItem("tb_kbw")) || [],
        x = AcFo(w);
      localStorage.setItem("tb_kbw", JSON.stringify([x, ...a.filter(y => y !== x)].slice(0, 300)));
    } catch {}
    AcPr = null;
  }
  const AcKp = {};
  function AcAdj(a, b) {
    const l =
        AcKp[p] ||
        (AcKp[p] = (() => {
          const M = {};
          (LAY[p] || []).forEach((r, y) =>
            r.forEach((c, i) => (M[c] = [i + (y === 2 ? 1.5 : y === 1 && r.length < (LAY[p][0] || []).length ? 0.5 : 0), y])),
          );
          return M;
        })()),
      A = l[a],
      B = l[b];
    return !!(A && B && Math.abs(A[1] - B[1]) <= 1 && Math.hypot(A[0] - B[0], A[1] - B[1]) < 1.6);
  }
  function AcDist(a, b, mx) {
    const n = a.length,
      m = b.length;
    if (Math.abs(n - m) > mx) return 9;
    let p2 = null,
      pv = [];
    for (let j = 0; j <= m; j++) pv[j] = j;
    for (let i = 1; i <= n; i++) {
      const c = [i];
      let mn = i;
      for (let j = 1; j <= m; j++) {
        const x = a[i - 1],
          y = b[j - 1],
          s = x === y ? 0 : AcAdj(x, y) ? 0.6 : 1;
        let v = Math.min(pv[j] + (i > 1 && a[i - 2] === x ? 0.6 : 1), c[j - 1] + (j > 1 && b[j - 2] === y ? 0.6 : 1), pv[j - 1] + s);
        i > 1 && j > 1 && x === b[j - 2] && a[i - 2] === y && (v = Math.min(v, p2[j - 2] + 0.8));
        c[j] = v;
        v < mn && (mn = v);
      }
      if (mn > mx) return 9;
      p2 = pv;
      pv = c;
    }
    return pv[m] + (a[0] !== b[0] ? 0.5 : 0);
  }
  function AcCase(w, t) {
    return w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase()
      ? t.toUpperCase()
      : w[0] !== w[0].toLowerCase()
        ? t[0].toUpperCase() + t.slice(1)
        : t;
  }
  /* current word before the caret → {w, a, b, list, fix} */
  function AcSt() {
    const P = u;
    if (!P || h !== "txt" || ly === 3 || P.type === "search" || P.selectionStart !== P.selectionEnd || P.dataset.mkpAll) return null;
    const v = P.value || "",
      s = P.selectionStart == null ? v.length : P.selectionStart;
    if (/^[\p{L}\p{M}'’]/u.test(v.slice(s))) return null;
    const m = v.slice(0, s).match(/(\p{L}[\p{L}\p{M}'’]*)$/u);
    if (!m) return null;
    const w = m[1].replace(/['’]+$/, ""),
      a = s - m[1].length;
    if (!w) return null;
    if (/[\d@#/\\_&=+]$/.test(v.slice(0, a))) return null;
    const l = AcLn(w),
      D = AcD[l];
    if (!D) {
      AcLd(l);
      return null;
    }
    if (D.st !== 2) return null;
    const f = AcFo(w),
      pro = AcPro(),
      ok = D.m.has(f) || pro.has(f),
      noFix = /\p{Lu}/u.test(w.slice(1)) || [...w].length < 3,
      cp = [];
    for (let i = 0; i < D.f.length && cp.length < 3; i++) {
      const x = D.f[i];
      x.length > f.length && x.startsWith(f) && cp.push(D.w[i]);
    }
    let fix = null,
      cr = [];
    if (!ok && !noFix) {
      const n = [...f].length,
        mx = n <= 4 ? 1 : n <= 6 ? 1.6 : 2.2;
      for (let i = 0; i < D.f.length; i++) {
        const x = D.f[i];
        if (Math.abs(x.length - f.length) > (n <= 4 ? 1 : 2)) continue;
        const dd = AcDist(f, x, mx);
        dd <= mx && cr.push([dd + 0.06 * Math.log2(i + 2), D.w[i], dd]);
      }
      cr.sort((x, y) => x[0] - y[0]);
      cr = cr.filter(x => x[2] <= cr[0][2] + 0.5).slice(0, 3);
      cr.length &&
        (!cp.length || (cr[0][2] <= 1 && D.m.get(AcFo(cr[0][1])) < 2e3 && D.m.get(AcFo(cr[0][1])) * 50 < D.m.get(AcFo(cp[0])))) &&
        (fix = AcCase(w, cr[0][1]));
    }
    const q = Q === "en" || l === "en" ? ["“", "”"] : ["«", "»"],
      L = [],
      seen = new Set([f]),
      put = (t, k, hl) => {
        const x = AcFo(t);
        if (seen.has(x) || L.length >= 3) return;
        seen.add(x);
        L.push({ t: AcCase(w, t), k, hl });
      };
    if (fix) {
      L.push({ t: w, k: "keep", q });
      put(cr[0][1], "c", 1);
      cr[1] && put(cr[1][1], "c");
      cp[0] && put(cp[0], "p");
    } else if (!ok) {
      (cr.length || cp.length) && L.push({ t: w, k: "keep", q });
      cr.forEach(x => put(x[1], "c"));
      cp.forEach(x => put(x, "p"));
    } else cp.forEach(x => put(x, "p"));
    L.length === 1 && L[0].k === "keep" && (L.length = 0);
    return { w, a, b: s, list: L, fix, l };
  }
  function SgH() {
    const S = (SgCur = AcSt());
    if (!S || !S.list.length) return "";
    const L = S.list.slice(),
      o3 = L.length === 3 && !S.fix && L[0].k !== "keep" ? [L[1], L[0], L[2]] : L;
    return o3
      .map(
        (x, i) =>
          (i ? '<i class="ksgd"></i>' : "") +
          '<button tabindex="-1" data-k="sg:' +
          L.indexOf(x) +
          '" class="ksg' +
          (x.hl ? " ksgh" : "") +
          (x.k === "keep" ? " ksgk" : "") +
          '">' +
          (x.q ? x.q[0] + y(x.t) + x.q[1] : y(x.t)) +
          "</button>",
      )
      .join("");
  }
  /* 3 cut words help nobody: while a suggestion is cut, drop the least likely one (the last of the list) */
  function SgFit() {
    const e = d && d.querySelector(".ksug");
    if (!e) return;
    for (let n = 0; n < 2; n++) {
      const B = [...e.querySelectorAll(".ksg")],
        C = B.filter(b => !b.classList.contains("ksgh"));
      if (B.length < 2 || !C.length || !B.some(b => b.scrollWidth > b.clientWidth + 1)) return;
      const r = b => (b.classList.contains("ksgk") ? -1 : +b.dataset.k.slice(3)),
        L = C.reduce((x, b) => (r(b) > r(x) ? b : x)),
        s =
          L.previousElementSibling && L.previousElementSibling.classList.contains("ksgd") ? L.previousElementSibling : L.nextElementSibling;
      s && s.classList.contains("ksgd") && s.remove();
      L.remove();
    }
  }
  function SgUpd() {
    SgQ ||
      (SgQ = requestAnimationFrame(() => {
        SgQ = 0;
        const e = d && d.querySelector(".ksug");
        e && ((e.innerHTML = SgH()), SgFit());
      }));
  }
  /* replace the current word by t and add sep (space after a tapped suggestion, the typed space/punctuation after autocorrect) */
  function AcPut(S, t, sep, rem) {
    const P = u;
    if (!P) return !1;
    const v = P.value || "",
      o0 = v.slice(S.a, S.b);
    try {
      P.setSelectionRange(S.a, S.b);
    } catch {
      return !1;
    }
    const sk = sep === " " && v[S.b] === " ";
    if (!U(P, t + (sk ? "" : sep))) {
      try {
        P.setSelectionRange(S.b, S.b);
      } catch {}
      return !1;
    }
    const e = S.a + t.length + sep.length;
    if (sk)
      try {
        P.setSelectionRange(e, e);
      } catch {}
    rem && (AcLast = { val: P.value, end: e, we: S.a + t.length, a: S.a, orig: o0 });
    return !0;
  }
  function AcFix(sep) {
    const S = AcSt();
    if (!S || !S.fix || /^(cln|clc|rcn|mcn|mwname|wwname|shn|gwho|pwhoname)$/.test(u.id || "")) return !1;
    return AcPut(S, S.fix, sep, 1);
  }
  function SgGo(i) {
    const S = SgCur && SgCur.b === (u && u.selectionStart) ? SgCur : AcSt();
    const x = S && S.list[+i];
    if (!x) return;
    x.k === "keep" && AcLrn(S.w);
    AcLast = null;
    AcPut(S, x.t, " ");
    m === 1 && ly === 0 && ((m = 0), _());
    J();
    SgUpd();
  }
  /* ⌫ right after an autocorrect gives the typed word back (and remembers it); like iOS the space / . , ! ? ; : that applied it stays and the caret
   goes after it (owner 12.12: «Тримай » → ⌫ → «Трмай », was «Трмай»). AcLast.we = end of the corrected word, A.end − we = the separator. */
  function AcRv() {
    const P = u,
      A = AcLast;
    AcLast = null;
    if (!P || !A || P.value !== A.val || P.selectionStart !== A.end || P.selectionEnd !== A.end) return !1;
    const we = A.we != null ? A.we : A.re != null ? A.re : A.end,
      sl = Math.max(0, A.end - we);
    try {
      P.setSelectionRange(A.a, we);
    } catch {
      return !1;
    }
    if (!U(P, A.orig)) return !1;
    const n = A.a + A.orig.length + sl;
    if (n <= (P.value || "").length && P.selectionStart === A.a + A.orig.length)
      try {
        P.setSelectionRange(n, n);
      } catch {}
    MkScr(P);
    P.tagName === "TEXTAREA" && CarVis(P);
    CarGo();
    AcLrn(A.orig);
    SgUpd();
    return !0;
  }
  /* tap inside the focused field: the app places the caret itself (iOS otherwise shows «Вставити / Вибрати» on a tap at the caret) */
  let MkT = null;
  document.addEventListener(
    "touchstart",
    e => {
      const P = u;
      MkT = null;
      if (!P || e.touches.length !== 1 || e.target !== P || document.activeElement !== P) return;
      const t = e.touches[0];
      MkT = { x: t.clientX, y: t.clientY, t: Date.now(), P, sy: scrollY };
    },
    { capture: !0, passive: !0 },
  );
  document.addEventListener(
    "touchmove",
    e => {
      const s = MkT,
        t = e.touches[0];
      s && t && Math.hypot(t.clientX - s.x, t.clientY - s.y) > 10 && (MkT = null);
    },
    { capture: !0, passive: !0 },
  );
  document.addEventListener(
    "touchend",
    e => {
      const s = MkT;
      MkT = null;
      if (!s || s.P !== u || e.target !== s.P || Date.now() - s.t > 450 || e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      if (Math.hypot(t.clientX - s.x, t.clientY - s.y) > 10) return;
      e.preventDefault();
      const P = s.P;
      SA(P, 0);
      const n = TaHit(P, t.clientX, t.clientY);
      try {
        P.setSelectionRange(n, n);
      } catch {}
      AcLast = null;
      CarGo();
      J();
      SgUpd();
    },
    { capture: !0, passive: !1 },
  );
  document.addEventListener(
    "contextmenu",
    e => {
      u && e.target === u && e.preventDefault();
    },
    !0,
  );
  function MkScr(P) {
    try {
      if (!P) return;
      if (P.tagName === "TEXTAREA") {
        if (P.selectionStart === P.value.length) P.scrollTop = P.scrollHeight;
        return;
      }
      if (P.tagName !== "INPUT") return;
      const cs = getComputedStyle(P),
        cx = (MkScr._c || (MkScr._c = document.createElement("canvas"))).getContext("2d"),
        v = P.value || "",
        pos = P.selectionStart == null ? v.length : P.selectionStart;
      cx.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
      const w = cx.measureText(v.slice(0, pos)).width + (parseFloat(cs.letterSpacing) || 0) * pos,
        vis = P.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0),
        m = Math.min(24, vis / 4);
      if (pos >= v.length) P.scrollLeft = P.scrollWidth;
      else if (w - P.scrollLeft > vis - m) P.scrollLeft = w - vis + m;
      else if (w < P.scrollLeft + m) P.scrollLeft = Math.max(0, w - m);
    } catch {}
  }
  window.MkSc = MkScr;
  function N(P, C) {
    P.dispatchEvent(new Event(C, { bubbles: !0 }));
  }
  /* bug 21.12: a number field (weight, reps…) never keeps letters — phone dictation or a late voice phrase wrote «Let's Baby» into a set's weight. Runs first (capture), so every other input handler sees the cleaned value */
  document.addEventListener(
    "input",
    e => {
      const P = e.target;
      if (!P || P.tagName !== "INPUT" || !NUMRE.test(im(P))) return;
      const v = P.value || "";
      if (!/\p{L}/u.test(v)) return;
      P.value = v
        .replace(/[\p{L}\p{M}'’ʼ"«»]/gu, "")
        .replace(/\s+/g, " ")
        .trim();
    },
    !0,
  );
  function SA(P, on) {
    on ? (P.dataset.mkpAll = "1") : delete P.dataset.mkpAll;
    P.classList.toggle("mkall", !!on && !!P.value);
  }
  function U(P, C) {
    let T = P.value || "",
      O = P.selectionStart,
      X = P.selectionEnd;
    ((O == null || X == null) && (O = X = T.length), P.dataset.mkpAll && ((O = 0), (X = T.length), SA(P, 0)));
    const Ct = T.slice(0, O) + C + T.slice(X),
      Tt = +P.getAttribute("maxlength") || 0;
    if (Tt > 0 && Ct.length > Tt) return !1;
    P.value = Ct;
    try {
      P.setSelectionRange(O + C.length, O + C.length);
    } catch {}
    return (MkScr(P), N(P, "input"), window.TypFx && TypFx(P, C), SgUpd(), !0);
  }
  const lastG = t => {
    try {
      if (window.Intl && Intl.Segmenter) {
        const s = [...new Intl.Segmenter().segment(t)];
        return s.length ? s[s.length - 1].segment : "";
      }
    } catch {}
    const c = [...t];
    let j = c.length - 1;
    if (j < 0) return "";
    const RI = x => /[\u{1F1E6}-\u{1F1FF}]/u.test(x);
    if (RI(c[j])) {
      let n = 0;
      for (let i = j; i >= 0 && RI(c[i]); i--) n++;
      return c.slice(n % 2 ? j : j - 1).join("");
    }
    for (;;) {
      for (; j > 0 && /[\uFE0F\u20E3\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}]/u.test(c[j]);) j--;
      if (j > 1 && c[j - 1] === "\u200d") {
        j -= 2;
        continue;
      }
      break;
    }
    return c.slice(j).join("");
  };
  const D = P =>
      P.id
        ? "#" + CSS.escape(P.id)
        : P.classList[0] && P.dataset.x != null
          ? P.tagName.toLowerCase() + "." + CSS.escape(P.classList[0]) + '[data-x="' + CSS.escape(P.dataset.x) + '"]'
          : null,
    S = P => {
      if (!P || P.isConnected) return P;
      const C = D(P);
      return (C && document.querySelector(C)) || null;
    };
  function L(P) {
    let C = u;
    if (C) {
      if (!C.isConnected) {
        const T = S(C);
        if (T) u = C = T;
        else {
          vt();
          return;
        }
      }
      if (P === "done") {
        const T = u;
        (vt(), T.blur());
        window.__kbDone && window.__kbDone(T);
        return;
      }
      if (P === "main") {
        const T = u,
          B = kbM();
        (vt(), T.blur());
        B ? B.click() : window.__kbDone && window.__kbDone(T);
        return;
      }
      if (P === "prev" || P === "next") {
        const T = v(),
          O = T.indexOf(C),
          X = T[O + (P === "next" ? 1 : -1)];
        if (X) {
          const Ct = D(X);
          N(C, "change");
          const Tt = X.isConnected ? X : Ct && document.querySelector(Ct);
          if (Tt) (Tt.focus(), document.activeElement === Tt && u !== Tt && it(Tt, kindOf(Tt)));
          else {
            const F = S(u) || u;
            vt();
            try {
              F.blur();
            } catch {}
          }
        } else P === "next" && (vt(), C.blur());
        return;
      }
      if (P === "bs") {
        if (AcRv()) return;
        SA(C, 0);
        let T = C.value || "",
          O = C.selectionStart,
          X = C.selectionEnd;
        (O == null && (O = X = T.length),
          O === X && O > 0 && (O = O - lastG(T.slice(0, O)).length),
          (C.value = T.slice(0, O) + T.slice(X)));
        try {
          C.setSelectionRange(O, O);
        } catch {}
        (MkScr(C), N(C, "input"), J(), SgUpd());
        return;
      }
      if (P === "dot") {
        if (im(C) !== "decimal") return;
        const T = C.dataset.mkpAll ? "" : C.value || "";
        if (/[.,]/.test(T)) return;
        U(C, C.dataset.pf === "r" ? "," : ".");
        return;
      }
      if (h === "num") {
        U(C, P);
        return;
      }
      if (P === "shift") {
        const t = Date.now();
        ((m = m === 2 ? 0 : t - (L._st || 0) < 320 ? 2 : m ? 0 : 1), (L._st = t), _());
        return;
      }
      if (P === "sym1") {
        ((ly = 1), _());
        return;
      }
      if (P === "sym2") {
        ((ly = 2), _());
        return;
      }
      if (P === "emoji") {
        ((ly = 3), (emR = null), _());
        return;
      }
      if (P.startsWith("ecat:")) {
        const sc = d.querySelector(".kesc"),
          s = sc && sc.querySelectorAll(".kesec")[+P.slice(5)];
        if (s) {
          cancelAnimationFrame(EI);
          sc.scrollLeft = s.offsetLeft;
          ESL = sc.scrollLeft;
          EsUpd();
        }
        return;
      }
      if (P === "abc") {
        ((ly = 0), (m = 0), _(), J());
        return;
      }
      if (P === "lang") {
        p = LANGS[(LANGS.indexOf(p) + 1) % LANGS.length];
        try {
          localStorage.setItem("tb_kbl", p);
        } catch {}
        ly === 3 || (ly = 0);
        rec && micOff();
        (_(), J());
        return;
      }
      if (P === "mic") {
        mic();
        return;
      }
      if (P === "sp") {
        (U(C, " "), ly === 1 || ly === 2 ? ((ly = 0), _()) : 0, J());
        return;
      }
      if (P === "ent") {
        if (C.tagName === "TEXTAREA" && !C.classList.contains("nmf")) {
          (U(C, "\n"), J());
          return;
        }
        const T = new KeyboardEvent("keydown", { key: "Enter", bubbles: !0, cancelable: !0 });
        if ((C.dispatchEvent(T), !T.defaultPrevented && document.activeElement === C)) {
          const O = v(),
            X = O.indexOf(C),
            Ct = O[X + 1],
            Tt = Ct && D(Ct);
          N(C, "change");
          const F = Ct && (Ct.isConnected ? Ct : Tt && document.querySelector(Tt));
          F ? F.focus() : (vt(), C.blur());
        }
        return;
      }
      if (P.startsWith("c:")) {
        U(C, cap(P.slice(2))) && m === 1 && ly === 0 && ((m = 0), _());
      }
    }
  }
  function J() {
    if (h !== "txt" || !u || ly !== 0) return;
    const P = (u.value || "").slice(0, u.selectionStart == null ? void 0 : u.selectionStart),
      C = u.type !== "search" && !u.closest("[data-nocap]") && (P === "" || /[.!?]\s$/.test(P) || /\n$/.test(P)) ? 1 : 0;
    m !== 2 && m !== C && ((m = C), _());
  }
  function flash(t) {
    hint = t;
    _();
    clearTimeout(flash._t);
    flash._t = setTimeout(() => {
      ((hint = ""), _());
    }, 3500);
  }
  function micOff() {
    if (rec) {
      const r = rec;
      rec = null;
      try {
        r.stop();
      } catch {}
    }
    recTxt = "";
    _();
  }
  function mic() {
    if (rec) {
      micOff();
      return;
    }
    if (!SR) {
      sysKb(1);
      return;
    }
    let r;
    try {
      r = new SR();
    } catch {
      sysKb(1);
      return;
    }
    ((r.lang = SRL[p]), (r.continuous = !0), (r.interimResults = !0), (rec = r), (recTxt = ""));
    /* bug 21.12: the last phrase arrives after stop(), when focus is already in a set's weight field. Text goes only into the text field where 🎤 was pressed: still there → at the caret, focus moved on → at its end; gone or not a text field → dropped */
    const tg = u;
    r.onresult = ev => {
      let it = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const x = ev.results[i],
          t = ((x[0] && x[0].transcript) || "").trim();
        if (!t) continue;
        if (x.isFinal) {
          const F = tg && tg.isConnected && kindOf(tg) === "txt" ? tg : null;
          if (F) {
            const on = F === u,
              s = F.value || "",
              q = !on || F.selectionStart == null ? s.length : F.selectionStart,
              pre = s.slice(0, q),
              sep = pre && !/[\s\n]$/.test(pre) ? " " : "",
              st = pre === "" || /[.!?]\s*$|\n$/.test(pre) ? t.charAt(0).toUpperCase() + t.slice(1) : t;
            if (on) U(F, sep + st);
            else {
              const ml = +F.getAttribute("maxlength") || 0,
                v = s + sep + st;
              (!ml || v.length <= ml) && ((F.value = v), N(F, "input"), N(F, "change"));
            }
          }
        } else it += t + " ";
      }
      rec === r && ((recTxt = it.trim()), _());
    };
    r.onerror = ev => {
      const e = ev && ev.error;
      if (e === "no-speech") return;
      const was = rec === r;
      ((rec = null), (recTxt = ""));
      was && (e === "not-allowed" || e === "service-not-allowed" ? sysKb(1) : flash(a("Не удалось распознать речь")));
    };
    r.onend = () => {
      if (rec === r)
        try {
          r.start();
        } catch {
          ((rec = null), _());
        }
    };
    try {
      (r.start(), k("light"), _());
    } catch {
      ((rec = null), sysKb(1));
    }
  }
  function sysKb(fromMic) {
    const P = u;
    if (!P) return;
    (P.classList.remove("mkfld"), P.removeAttribute("spellcheck"), P.removeAttribute("autocorrect"));
    fromMic && typeof tt == "function" && setTimeout(() => tt(a("Нажмите 🎤 на клавиатуре телефона, чтобы надиктовать")), 350);
    $();
  }
  function $() {
    const P = u;
    rec && micOff();
    (vt(), (P.dataset.mkpSys = "1"));
    const C = P.dataset.mkp;
    (C ? P.setAttribute("inputmode", C) : P.removeAttribute("inputmode"), delete P.dataset.mkp, P.blur(), P.focus());
  }
  function it(P, C) {
    d || j();
    CarGo();
    const T = u !== P;
    T && rec && micOff();
    ((u = P),
      (h = C),
      T && ((ly = 0), (m = 0), (hint = "")),
      C === "num" && SA(P, 1),
      _(),
      J(),
      d.classList.add("on"),
      requestAnimationFrame(() => {
        const O = d.offsetHeight;
        (document.documentElement.style.setProperty("--kb", O + "px"), document.documentElement.classList.add("kbopen"), fg(P, O));
      }));
  }
  function vt() {
    (rec && micOff(),
      popOff(),
      (pr = null),
      document.documentElement.classList.remove("kbmain"),
      d && d.classList.remove("on"),
      u && (N(u, "change"), SA(u, 0)),
      (u = null),
      document.documentElement.classList.remove("kbopen"),
      document.documentElement.style.setProperty("--kb", "0px"));
  }
  let CEl = null,
    CLp = 0,
    CSg = "",
    CMr = null,
    CPv = null,
    CHt = 0;
  function CarPos(P, at) {
    const cs = getComputedStyle(P),
      r = P.getBoundingClientRect(),
      v = P.value || "",
      s = at != null ? at : P.selectionStart == null ? v.length : P.selectionStart,
      fs = parseFloat(cs.fontSize) || 16,
      f = k => parseFloat(cs[k]) || 0;
    if (P.tagName === "TEXTAREA") {
      const L = TaL(P),
        h = Math.min(L.lh, fs * 1.25);
      return {
        x: r.left + f("borderLeftWidth") + L.X[Math.min(s, L.n)] - P.scrollLeft,
        y: r.top + f("borderTopWidth") + L.Y[Math.min(s, L.n)] - P.scrollTop - h / 2,
        h,
        r,
        cs,
      };
    }
    const cx = (MkScr._c || (MkScr._c = document.createElement("canvas"))).getContext("2d");
    cx.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    const ls = f("letterSpacing"),
      W = t => cx.measureText(t).width + ls * t.length,
      pl = f("paddingLeft"),
      cw = P.clientWidth - pl - f("paddingRight"),
      ta = cs.textAlign;
    let off = 0;
    if (/center|right|end/.test(ta)) {
      const fu = W(v);
      fu < cw && (off = ta === "center" ? (cw - fu) / 2 : cw - fu);
    }
    const ch = P.clientHeight - f("paddingTop") - f("paddingBottom"),
      h = Math.max(10, Math.min(fs * 1.25, P.clientHeight - 2));
    return {
      x: r.left + f("borderLeftWidth") + pl + off + W(v.slice(0, s)) - P.scrollLeft,
      y: r.top + f("borderTopWidth") + f("paddingTop") + (ch - h) / 2,
      h,
      r,
      cs,
    };
  }
  function CarOff() {
    CEl && CEl.classList.remove("on");
    CPv && (CPv.classList.remove("mkcf"), (CPv = null));
    CSg = "";
  }
  function CarTick() {
    CLp = 0;
    const P = u;
    if (!P || !P.isConnected || document.activeElement !== P) {
      CarOff();
      return;
    }
    CEl ||
      ((CEl = document.createElement("i")), (CEl.id = "mkcar"), CEl.setAttribute("aria-hidden", "true"), document.body.appendChild(CEl));
    CPv !== P && (CPv && CPv.classList.remove("mkcf"), (CPv = P));
    const r = P.getBoundingClientRect(),
      kb = d && d.classList.contains("on") ? d.getBoundingClientRect().top : innerHeight,
      sg = [
        P.value,
        P.selectionStart,
        P.selectionEnd,
        P.dataset.mkpAll || "",
        r.left | 0,
        r.top | 0,
        r.width | 0,
        r.height | 0,
        P.scrollLeft | 0,
        P.scrollTop | 0,
        kb | 0,
      ].join("|");
    if (sg !== CSg) {
      CSg = sg;
      let ok = !P.dataset.mkpAll && P.selectionStart === P.selectionEnd;
      if (ok) {
        try {
          const c = CarPos(P),
            bl = parseFloat(c.cs.borderLeftWidth) || 0,
            br = parseFloat(c.cs.borderRightWidth) || 0;
          c.x = Math.max(r.left + bl + 1, Math.min(c.x, r.right - br - 3));
          ok = c.y >= r.top - 2 && c.y + c.h <= r.bottom + 2 && c.y >= 0 && c.y + c.h <= kb - 2;
          if (ok) {
            CEl.style.transform = "translate(" + Math.round(c.x * 2) / 2 + "px," + Math.round(c.y) + "px)";
            CEl.style.height = Math.round(c.h) + "px";
          }
        } catch {
          ok = !1;
        }
      }
      CEl.classList.toggle("on", ok);
      P.classList.toggle("mkcf", ok);
      CEl.classList.add("hold");
      clearTimeout(CHt);
      CHt = setTimeout(() => CEl && CEl.classList.remove("hold"), 520);
    }
    CLp = requestAnimationFrame(CarTick);
  }
  function CarGo() {
    CLp || (CLp = requestAnimationFrame(CarTick));
  }
  const Ht = P => {
    P.dataset.mkp == null && ((P.dataset.mkp = P.getAttribute("inputmode") || ""), P.setAttribute("inputmode", "none"));
    kindOf(P) === "txt" && (AcLd(p), p === "en" && AcLd(Q === "ru" ? "ru" : "uk"));
    P.classList.contains("mkfld") ||
      (P.classList.add("mkfld"),
      P.setAttribute("spellcheck", "false"),
      P.setAttribute("autocorrect", "off"),
      P.setAttribute("autocomplete", "off"));
  };
  return (
    document.addEventListener(
      "pointerdown",
      P => {
        const C = P.target.closest && P.target.closest("input,textarea");
        C && kindOf(C) && Ht(C);
        C && C === u && C.dataset.mkpAll && SA(C, 0);
      },
      !0,
    ),
    document.addEventListener("focusin", P => {
      const C = P.target,
        T = kindOf(C);
      T ? (Ht(C), it(C, T)) : u && C !== u && vt();
    }),
    document.addEventListener("focusout", P => {
      const C = P.target;
      setTimeout(() => {
        C && C.dataset && C.dataset.mkpSys && document.activeElement !== C && delete C.dataset.mkpSys;
        const T = document.activeElement;
        u && T !== u && !(T && kindOf(T)) && vt();
      }, 80);
    }),
    document.addEventListener("pointerdown", P => {
      if (u && d && !P.mkpIn && !d.contains(P.target) && P.target !== u && !(P.target.closest && P.target.closest("input,textarea"))) {
        const C = u,
          R = document.documentElement,
          kv = R.style.getPropertyValue("--kb"),
          ko = R.classList.contains("kbopen"),
          km = R.classList.contains("kbmain");
        (vt(), C.blur());
        if (P.target.closest && P.target.closest("[data-a]") && kv && kv !== "0px") {
          /* keep the layout until the click: the hidden main button ([data-kbmain]) must not reappear under the finger (15.12) */ (R.style.setProperty(
            "--kb",
            kv,
          ),
            ko && R.classList.add("kbopen"),
            km && R.classList.add("kbmain"));
          let dn = 0;
          const h = () => {
            dn || ((dn = 1), u || (R.style.setProperty("--kb", "0px"), R.classList.remove("kbopen", "kbmain")));
          };
          (addEventListener("click", () => setTimeout(h, 0), { once: !0 }), setTimeout(h, 700));
        }
      }
    }),
    document.addEventListener("selectionchange", () => {
      u && document.activeElement === u && h === "txt" && (pr || J(), SgUpd());
    }),
    { hide: vt, on: () => !!u }
  );
})();
const DGI =
  '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><circle cx="6" cy="4" r="1.6"/><circle cx="12" cy="4" r="1.6"/><circle cx="6" cy="9" r="1.6"/><circle cx="12" cy="9" r="1.6"/><circle cx="6" cy="14" r="1.6"/><circle cx="12" cy="14" r="1.6"/></svg>';
const DRG = (() => {
  const hasH = el => !!el.querySelector(".dgh");
  const CFG = [
    {
      sel: ".pitem",
      ok: el => !!o.pe && hasH(el),
      drop: (f, t) => {
        Et();
        const s = o.pe.items;
        if (!s[f] || !s[t]) return;
        const [m] = s.splice(f, 1);
        s.splice(t, 0, m);
        [t, t + 1, t > f ? f : f + 1].forEach(i => {
          s[i] && delete s[i].ss;
        });
        (k("ok"), Dt());
      },
    },
    {
      sel: "article.ex[data-ex]",
      ok: el => !!o.act && !!el.closest("#view"),
      drop: (f, t, P) => {
        const e = o.act,
          n = e.order,
          sj = ds(e),
          bl = [];
        n.forEach((x, i) => {
          i > 0 && sj.includes(x) && bl.length ? bl[bl.length - 1].push(x) : bl.push([x]);
        });
        const bOf = x => bl.findIndex(b => b.includes(x)),
          ids = P.list0.map(a => +a.dataset.ex),
          idx = ids.map(bOf);
        if (idx.some(i => i < 0) || new Set(idx).size !== idx.length) return;
        const slots = [...idx].sort((a, b) => a - b),
          perm = [...idx],
          [mv] = perm.splice(f, 1);
        perm.splice(t, 0, mv);
        const nb = bl.slice();
        slots.forEach((sl, j) => {
          nb[sl] = bl[perm[j]];
        });
        e.order = [].concat(...nb);
        (It(), k("ok"), A());
      },
    },
    {
      sel: "article.meal",
      ok: hasH,
      drop: (f, t) => {
        const d = t > f ? 1 : -1;
        let i = f;
        for (; i !== t; i += d) G.mpmove(i + ":" + d);
      },
    },
    {
      sel: "ol.gmlist>li",
      ok: el => !!o.gen && !!el.closest("#sheet"),
      drop: (f, t, P) => {
        Pt();
        const dv = P.el.closest(".gmday"),
          c = [...document.querySelectorAll("#sheet .gmday")].indexOf(dv),
          D = Je(o.gen)[c];
        if (!D) return;
        const L = Ms(D);
        if (!L[f] || !L[t]) return;
        const [m] = L.splice(f, 1);
        L.splice(t, 0, m);
        (k("ok"), ln(), ae());
      },
    },
    {
      sel: ".plan.gmday.myc",
      ok: el => !!o.gen && !!el.closest("#sheet"),
      start: () => document.documentElement.classList.add("gmcomp"),
      stop: () => document.documentElement.classList.remove("gmcomp"),
      drop: (f, t) => {
        Pt();
        const g = o.gen,
          C = g.custom;
        if (!Array.isArray(C)) return;
        Array.isArray(g.cn) || (g.cn = []);
        const ix = C.map((n, i) => (n[0] === "_r" ? -1 : i)).filter(i => i >= 0);
        if (ix[f] == null || ix[t] == null) return;
        const D = ix.map(i => [C[i], g.cn[i] || ""]),
          [m] = D.splice(f, 1);
        D.splice(t, 0, m);
        ix.forEach((i, j) => {
          ((C[i] = D[j][0]), (g.cn[i] = D[j][1]));
          const n = document.getElementById("gcn_" + i);
          n && (n.value = D[j][1]);
        });
        (k("ok"), ln(), ae());
      },
    },
    {
      sel: ".plan.gmday",
      ok: el => !!o.gen && !!el.closest("#sheet"),
      start: () => document.documentElement.classList.add("gmcomp"),
      stop: () => document.documentElement.classList.remove("gmcomp"),
      drop: (f, t) => {
        Pt();
        const L = Je(o.gen);
        if (!L[f] || !L[t]) return;
        const [m] = L.splice(f, 1);
        L.splice(t, 0, m);
        L.forEach((d, i) => {
          const n = document.getElementById("gmn_" + i);
          n && (n.value = d.n || "");
        });
        (k("ok"), ln(), ae());
      },
    },
  ];
  let P = null,
    supp = 0;
  const scr = () => (P.sc ? P.sc.scrollTop : scrollY),
    items = () => [...P.box.children].filter(x => x.matches(P.cfg.sel));
  const end = () => {
    if (!P) return;
    const Q = P;
    P = null;
    clearTimeout(Q.t);
    DGH();
    if (!Q.on) return;
    supp = Date.now() + 450;
    Q.el.style.transform = "";
    const y0 = Q.el.getBoundingClientRect().top;
    try {
      Q.cfg.stop && Q.cfg.stop();
    } catch {}
    (Q.el.classList.remove("dgon"), document.documentElement.classList.remove("dging"));
    try {
      w("#sheet").hidden && !w("#bioov") && B && B.enableVerticalSwipes && B.enableVerticalSwipes();
    } catch {}
    const to = Q.el.isConnected ? [...Q.box.children].filter(x => x.matches(Q.cfg.sel)).indexOf(Q.el) : -1;
    if (to >= 0 && to !== Q.from) {
      try {
        Q.cfg.drop(Q.from, to, Q);
      } catch (e) {
        console.error(e);
        A();
      }
    }
    try {
      UFOC(Q, y0, to);
    } catch (e) {
      console.error(e);
    }
  };
  document.addEventListener(
    "pointerdown",
    e => {
      if (P || e.button > 0) return;
      const t = e.target;
      if (!t.closest || t.closest("input,textarea,select,[data-sw],#mkp,#sheet .bx")) return;
      let cfg = null,
        el = null;
      for (const c of CFG) {
        const x = t.closest(c.sel);
        if (x && c.ok(x)) {
          ((cfg = c), (el = x));
          break;
        }
      }
      if (!el) return;
      const box = el.parentElement,
        list = [...box.children].filter(x => x.matches(cfg.sel));
      if (list.length < 2) return;
      P = {
        cfg,
        el,
        box,
        list0: list,
        from: list.indexOf(el),
        x0: e.clientX,
        y0: e.clientY,
        id: e.pointerId,
        on: !1,
        sc: el.closest(".panel"),
      };
      try {
        P.bi = [...new Set([...FROOT(box).querySelectorAll(cfg.sel)].map(x => x.parentElement))].indexOf(box);
      } catch {}
      const go = () => {
        if (!P || P.on || !el.isConnected) return;
        (DGH(), (P.on = !0), el.classList.add("dgon"), document.documentElement.classList.add("dging"));
        P.y = P.cy + scr();
        try {
          FOC(P);
        } catch (x) {
          console.error(x);
        }
        k("medium");
        try {
          B && B.disableVerticalSwipes && B.disableVerticalSwipes();
        } catch {}
        try {
          getSelection().removeAllRanges();
        } catch {}
      };
      P.cy = e.clientY;
      DGH(el);
      P.t = setTimeout(go, HOLDMS);
    },
    !0,
  );
  document.addEventListener(
    "pointermove",
    e => {
      if (!P || e.pointerId !== P.id) return;
      P.cy = e.clientY;
      if (!P.on) {
        Math.hypot(e.clientX - P.x0, e.clientY - P.y0) > 10 && (clearTimeout(P.t), DGH(), (P = null));
        return;
      }
      if (!P.el.isConnected) {
        end();
        return;
      }
      const TR = () => {
        let dy = e.clientY + scr() - P.y;
        const r = P.el.getBoundingClientRect(),
          nt = r.top - (P.dy || 0),
          b = P.box.getBoundingClientRect();
        dy = Math.max(b.top - nt, Math.min(b.bottom - r.height - nt, dy));
        P.dy = dy;
        P.el.style.transform = "translateY(" + dy + "px)";
        return b;
      };
      for (let n = 0; n < 3; n++) {
        const b = TR(),
          L = items(),
          i = L.indexOf(P.el),
          pv = L[i - 1],
          nx = L[i + 1],
          er = P.el.getBoundingClientRect(),
          cy = er.top + er.height / 2;
        if (nx && (er.bottom > nx.getBoundingClientRect().bottom - nx.offsetHeight * 0.5 || (er.bottom >= b.bottom - 2 && !L[i + 2]))) {
          const o0 = P.el.offsetTop;
          (P.box.insertBefore(nx, P.el), (P.y += P.el.offsetTop - o0), k("light"));
        } else if (pv && (er.top < pv.getBoundingClientRect().top + pv.offsetHeight * 0.5 || (er.top <= b.top + 2 && i === 1))) {
          const o0 = P.el.offsetTop;
          (P.box.insertBefore(P.el, pv), (P.y += P.el.offsetTop - o0), k("light"));
        } else break;
      }
      TR();
      const H = P.sc ? P.sc.getBoundingClientRect() : { top: 0, bottom: innerHeight },
        dz = 70;
      e.clientY < H.top + dz ? (P.sc || window).scrollBy(0, -14) : e.clientY > H.bottom - dz && (P.sc || window).scrollBy(0, 14);
    },
    { passive: !0 },
  );
  document.addEventListener(
    "touchmove",
    e => {
      P && P.on && e.cancelable && e.preventDefault();
    },
    { passive: !1 },
  );
  document.addEventListener("pointerup", e => {
    P && e.pointerId === P.id && end();
  });
  document.addEventListener("pointercancel", e => {
    P && e.pointerId === P.id && end();
  });
  window.addEventListener(
    "click",
    e => {
      Date.now() < supp && (e.stopPropagation(), e.preventDefault(), (supp = 0));
    },
    !0,
  );
  document.addEventListener("contextmenu", e => {
    P && e.preventDefault();
  });
  return { on: () => !!(P && P.on) };
})();
function Gd(t) {
  if (t && t.closest(".panel")) return 0;
  const e = document.querySelector(".wbar");
  if (!e || !e.offsetParent) return 0;
  const n = e.getBoundingClientRect();
  return n.bottom > 0 && n.top < innerHeight * 0.5 ? n.bottom : 0;
}
function fg(t, e) {
  const n = t.getBoundingClientRect(),
    s = innerHeight - e,
    i = Gd(t);
  if (n.top >= Math.max(70, i + 8) && n.bottom <= s - 24) return;
  const l = n.top - Math.max(i + 16, Math.min(140, (s - i) * 0.28 + i)),
    r = t.closest(".panel");
  r && !w("#sheet").hidden ? r.scrollBy({ top: l, behavior: "smooth" }) : window.scrollBy({ top: l, behavior: "smooth" });
}
function Ds(t) {
  if (gi && gi.on()) return;
  const e = window.visualViewport,
    n = e ? Math.max(0, Math.round(innerHeight - e.height - e.offsetTop)) : 0;
  (document.documentElement.style.setProperty("--kb", n + "px"), document.documentElement.classList.toggle("kbopen", n > 80));
  const s = document.activeElement;
  if (!t || !s || !/^(INPUT|TEXTAREA|SELECT)$/.test(s.tagName)) return;
  const i = e ? e.offsetTop : 0,
    l = e ? e.height : innerHeight,
    r = s.getBoundingClientRect(),
    c = Gd(s);
  if (r.top >= i + Math.max(70, c + 8) && r.bottom <= i + l - 24) return;
  const p = r.top - (i + Math.max(c + 16, Math.min(140, l * 0.28))),
    d = s.closest(".panel");
  d && !w("#sheet").hidden ? d.scrollBy({ top: p, behavior: "smooth" }) : window.scrollBy({ top: p, behavior: "smooth" });
}
(window.visualViewport &&
  (visualViewport.addEventListener("resize", () => Ds(!0)), visualViewport.addEventListener("scroll", () => Ds(!1))),
  document.addEventListener("focusin", t => {
    /^(INPUT|TEXTAREA|SELECT)$/.test(t.target.tagName) && (setTimeout(() => Ds(!0), 60), setTimeout(() => Ds(!0), 420));
  }),
  document.addEventListener("focusout", () =>
    setTimeout(() => {
      /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "") || Ds(!1);
    }, 120),
  ));
try {
  B && B.onEvent && B.onEvent("viewportChanged", () => Ds(!0));
} catch {}
document.addEventListener("keydown", t => {
  const e = t.target;
  if (
    t.key !== "Enter" ||
    (e.tagName !== "INPUT" && !(e.classList && e.classList.contains("nmf"))) ||
    t.isComposing ||
    /^(newex|rnm)$/.test(e.id) ||
    e.type === "search" ||
    e.closest("[data-enter]")
  )
    return;
  const n = e.closest(".panel") || document,
    s = [...n.querySelectorAll("input:not([type=hidden]):not([disabled]):not([type=checkbox]):not([type=radio]),textarea")].filter(
      l => l.offsetParent,
    ),
    i = s.indexOf(e);
  i >= 0 && i < s.length - 1 ? (t.preventDefault(), s[i + 1].focus()) : i === s.length - 1 && e.blur();
});
function Xa(t) {
  try {
    if (!B || !B.isVersionAtLeast || !B.isVersionAtLeast("8.0") || !/^(ios|android)$/.test(B.platform || "")) return;
    (t && !B.isFullscreen && !Xa._asked && ((Xa._asked = 1), B.requestFullscreen()),
      t || ((Xa._asked = 0), B.isFullscreen && Xa._mine && B.exitFullscreen()),
      t ? (Xa._mine = 1) : (Xa._mine = 0));
  } catch {}
}
try {
  if (B && B.onEvent) {
    const t = document.documentElement,
      e = () => {
        const n = !!B.isFullscreen;
        t.classList.toggle("tgfs", n);
        const s = +(B.safeAreaInset || {}).top || 0,
          i = +(B.contentSafeAreaInset || {}).top || 0;
        let l = s + i;
        (n && l < 80 && (l = Math.max(l, (s || 50) + 46)), t.style.setProperty("--sa-top", (n ? l : 0) + "px"));
        const sb = +(B.safeAreaInset || {}).bottom || 0,
          cb = +(B.contentSafeAreaInset || {}).bottom || 0;
        let lb = sb + cb;
        n && lb < 34 && (lb = 34);
        t.style.setProperty("--sa-bot", lb + "px");
      };
    (["fullscreenChanged", "safeAreaChanged", "contentSafeAreaChanged", "viewportChanged", "activated"].forEach(n => {
      try {
        B.onEvent(n, e);
      } catch {}
    }),
      B.onEvent("fullscreenFailed", () => {}),
      document.addEventListener("visibilitychange", () => {
        (setTimeout(e, 60), setTimeout(e, 600));
      }),
      addEventListener("resize", e),
      setInterval(e, 2e3),
      e());
  }
} catch {}
