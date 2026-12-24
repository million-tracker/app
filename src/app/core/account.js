/* 24.12 (owner's check, items 1, 2, 5, 9–11): two Telegram accounts may share one localStorage. Everything Million keeps there (tb_…) belongs to the account tb_acc.
   Another account opens the app → the records of the previous one are put aside as "acc_<Telegram id>_tb_…" and come back when he opens it again; nothing is deleted.
   Runs before anything else reads localStorage. Kept in place: keys of the device (AcD) and keys with the Telegram id in the name (AcU). Rules: docs/zones/data.md «Two accounts». */
var AcD = /^tb_(acc|lang|brand|theme|spl_day|splash_force|biofem|errd)$/,
  AcU = /^tb_(q|cp|cpw|trp)_/;
function AcMv(a, b) {
  var v = localStorage.getItem(a);
  if (v == null) return;
  try {
    /* written first: a start cut here loses nothing */
    localStorage.setItem(b, v);
    localStorage.removeItem(a);
  } catch (e) {
    /* no room for two: removed first */
    localStorage.removeItem(a);
    try {
      localStorage.setItem(b, v);
    } catch (e2) {
      localStorage.setItem(a, v);
      throw e2;
    }
  }
}
/* tb_acc belongs to another account while this page is open (no room to put his records aside, or he opened the app in another window):
   from now on this page reads and writes its own put-aside records "acc_<u>_tb_…", never the ones under tb_… */
function AcOwn(u) {
  if (AcOwn.on) return;
  AcOwn.on = 1;
  var S = Storage.prototype;
  ["getItem", "setItem", "removeItem"].forEach(function (m) {
    var f = S[m];
    S[m] = function (k) {
      k = String(k);
      if (this === localStorage && k.slice(0, 3) === "tb_" && !AcD.test(k) && !AcU.test(k)) arguments[0] = "acc_" + u + "_" + k;
      return f.apply(this, arguments);
    };
  });
}
function AcRun() {
  var u = "";
  try {
    u = String(window.Telegram.WebApp.initDataUnsafe.user.id || "");
  } catch (e) {}
  if (!u) return;
  var was = "",
    own = [],
    done = [],
    known = 1,
    cut = function () {
      /* the spare copies of cloud values (core/broken.js) are made again */
      Object.keys(localStorage).forEach(function (k) {
        k.indexOf("tb_cp_") === 0 && localStorage.removeItem(k);
      });
    },
    move = function () {
      own.forEach(function (k) {
        if (localStorage.getItem(k) == null) return;
        AcMv(k, "acc_" + was + "_" + k);
        done.push(k);
      });
      localStorage.setItem("tb_acc", u);
    };
  try {
    var K = Object.keys(localStorage);
    was = localStorage.getItem("tb_acc") || "";
    own = K.filter(function (k) {
      return k.slice(0, 3) === "tb_" && !AcD.test(k) && !AcU.test(k);
    });
    if (!was && own.length) {
      /* the first start of this version: whose records are these? The journal of workouts, the mark of an unsent plan list and unsent changes know the id */
      var I = {};
      ["tb_pj", "tb_bk_pt"].forEach(function (k) {
        try {
          var j = JSON.parse(localStorage.getItem(k) || "null");
          j && j.u && (I[j.u] = 1);
        } catch (e) {}
      });
      K.forEach(function (k) {
        var m = /^tb_q_(\d+)_/.exec(k);
        m && (I[m[1]] = 1);
      });
      var L = Object.keys(I);
      if (L.length === 1 && L[0] !== u) was = L[0];
      /* sure: the backups made before they had an owner are his */
      if (L.length === 1 && L[0] === u) {
        var O = {};
        try {
          O = JSON.parse(localStorage.getItem("tb_bk_own") || "{}") || {};
        } catch (e) {}
        ["plans", "labs", "cl", "wtrash", "cfx"].forEach(function (k) {
          O[k] || (O[k] = u);
        });
        try {
          localStorage.setItem("tb_bk_own", JSON.stringify(O));
        } catch (e) {
          known = 0;
          cut();
          localStorage.setItem("tb_bk_own", JSON.stringify(O));
          known = 1;
        }
      }
    }
  } catch (e) {}
  if (was && was !== u)
    try {
      try {
        move();
      } catch (e) {
        cut();
        move();
      }
    } catch (e) {
      /* all or nothing: what was put aside comes back (it had room before), then the next start tries again */
      done.forEach(function (k) {
        try {
          AcMv("acc_" + was + "_" + k, k);
        } catch (e2) {}
      });
      AcOwn(u);
      return;
    }
  else if (!was && known)
    try {
      localStorage.setItem("tb_acc", u);
    } catch (e) {}
  /* every start: a return that was cut half-way is finished */
  var p = "acc_" + u + "_";
  Object.keys(localStorage).forEach(function (k) {
    if (k.indexOf(p) !== 0) return;
    try {
      var t = k.slice(p.length),
        v = localStorage.getItem(t);
      v == null ? AcMv(k, t) : v === localStorage.getItem(k) && localStorage.removeItem(k);
    } catch (e) {}
  });
  /* the app was left open and the other account opened it meanwhile: what this page still writes goes to its own records, and it starts again when it is shown */
  var ck = function () {
    var a = localStorage.getItem("tb_acc");
    if (!a || (a === u && !AcOwn.on)) return;
    AcOwn(u);
    document.visibilityState === "visible" && location.reload();
  };
  window.addEventListener("storage", function (e) {
    e.key === "tb_acc" && e.newValue && e.newValue !== u && AcOwn(u);
  });
  document.addEventListener("visibilitychange", ck, true);
  window.addEventListener(
    "pagehide",
    function () {
      var a = localStorage.getItem("tb_acc");
      a && a !== u && AcOwn(u);
    },
    true,
  );
}
AcRun();
