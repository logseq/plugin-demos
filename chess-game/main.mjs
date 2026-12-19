var Qn = Object.defineProperty;
var Gn = (t, e, r) => e in t ? Qn(t, e, { enumerable: !0, configurable: !0, writable: !0, value: r }) : t[e] = r;
var N = (t, e, r) => Gn(t, typeof e != "symbol" ? e + "" : e, r);
function Yn(t) {
  return t !== null ? { comment: t, variations: [] } : { variations: [] };
}
function Zn(t, e, r, n, i) {
  const s = { move: t, variations: i };
  return e && (s.suffix = e), r && (s.nag = r), n !== null && (s.comment = n), s;
}
function Xn(...t) {
  const [e, ...r] = t;
  let n = e;
  for (const i of r)
    i !== null && (n.variations = [i, ...i.variations], i.variations = [], n = i);
  return e;
}
function Jn(t, e) {
  if (e.marker && e.marker.comment) {
    let r = e.root;
    for (; ; ) {
      const n = r.variations[0];
      if (!n) {
        r.comment = e.marker.comment;
        break;
      }
      r = n;
    }
  }
  return {
    headers: t,
    root: e.root,
    result: (e.marker && e.marker.result) ?? void 0
  };
}
function ei(t, e) {
  function r() {
    this.constructor = t;
  }
  r.prototype = e.prototype, t.prototype = new r();
}
function $e(t, e, r, n) {
  var i = Error.call(this, t);
  return Object.setPrototypeOf && Object.setPrototypeOf(i, $e.prototype), i.expected = e, i.found = r, i.location = n, i.name = "SyntaxError", i;
}
ei($e, Error);
function vt(t, e, r) {
  return r = r || " ", t.length > e ? t : (e -= t.length, r += r.repeat(e), t + r.slice(0, e));
}
$e.prototype.format = function(t) {
  var e = "Error: " + this.message;
  if (this.location) {
    var r = null, n;
    for (n = 0; n < t.length; n++)
      if (t[n].source === this.location.source) {
        r = t[n].text.split(/\r\n|\n|\r/g);
        break;
      }
    var i = this.location.start, s = this.location.source && typeof this.location.source.offset == "function" ? this.location.source.offset(i) : i, o = this.location.source + ":" + s.line + ":" + s.column;
    if (r) {
      var a = this.location.end, d = vt("", s.line.toString().length, " "), g = r[i.line - 1], _ = i.line === a.line ? a.column : g.length + 1, I = _ - i.column || 1;
      e += `
 --> ` + o + `
` + d + ` |
` + s.line + " | " + g + `
` + d + " | " + vt("", i.column - 1, " ") + vt("", I, "^");
    } else
      e += `
 at ` + o;
  }
  return e;
};
$e.buildMessage = function(t, e) {
  var r = {
    literal: function(g) {
      return '"' + i(g.text) + '"';
    },
    class: function(g) {
      var _ = g.parts.map(function(I) {
        return Array.isArray(I) ? s(I[0]) + "-" + s(I[1]) : s(I);
      });
      return "[" + (g.inverted ? "^" : "") + _.join("") + "]";
    },
    any: function() {
      return "any character";
    },
    end: function() {
      return "end of input";
    },
    other: function(g) {
      return g.description;
    }
  };
  function n(g) {
    return g.charCodeAt(0).toString(16).toUpperCase();
  }
  function i(g) {
    return g.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(_) {
      return "\\x0" + n(_);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(_) {
      return "\\x" + n(_);
    });
  }
  function s(g) {
    return g.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(_) {
      return "\\x0" + n(_);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(_) {
      return "\\x" + n(_);
    });
  }
  function o(g) {
    return r[g.type](g);
  }
  function a(g) {
    var _ = g.map(o), I, p;
    if (_.sort(), _.length > 0) {
      for (I = 1, p = 1; I < _.length; I++)
        _[I - 1] !== _[I] && (_[p] = _[I], p++);
      _.length = p;
    }
    switch (_.length) {
      case 1:
        return _[0];
      case 2:
        return _[0] + " or " + _[1];
      default:
        return _.slice(0, -1).join(", ") + ", or " + _[_.length - 1];
    }
  }
  function d(g) {
    return g ? '"' + i(g) + '"' : "end of input";
  }
  return "Expected " + a(t) + " but " + d(e) + " found.";
};
function ti(t, e) {
  e = e !== void 0 ? e : {};
  var r = {}, n = e.grammarSource, i = { pgn: ir }, s = ir, o = "[", a = '"', d = "]", g = ".", _ = "O-O-O", I = "O-O", p = "0-0-0", b = "0-0", T = "$", v = "{", O = "}", R = ";", W = "(", _e = ")", Ze = "1-0", pt = "0-1", me = "1/2-1/2", Wr = "*", yt = /^[a-zA-Z]/, Ut = /^[^"]/, Xe = /^[0-9]/, Kt = /^[.]/, Ft = /^[a-zA-Z1-8\-=]/, Vr = /^[+#]/, zt = /^[!?]/, Ht = /^[^}]/, Wt = /^[^\r\n]/, Vt = /^[ \t\r\n]/, Qr = J("tag pair"), Gr = U("[", !1), Qt = U('"', !1), Yr = U("]", !1), Zr = J("tag name"), _t = ie([["a", "z"], ["A", "Z"]], !1, !1), Xr = J("tag value"), Gt = ie(['"'], !0, !1), Jr = J("move number"), Je = ie([["0", "9"]], !1, !1), en = U(".", !1), Yt = ie(["."], !1, !1), tn = J("standard algebraic notation"), rn = U("O-O-O", !1), nn = U("O-O", !1), sn = U("0-0-0", !1), on = U("0-0", !1), Zt = ie([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], !1, !1), an = ie(["+", "#"], !1, !1), ln = J("suffix annotation"), Xt = ie(["!", "?"], !1, !1), cn = J("NAG"), un = U("$", !1), fn = J("brace comment"), hn = U("{", !1), Jt = ie(["}"], !0, !1), dn = U("}", !1), gn = J("rest of line comment"), pn = U(";", !1), er = ie(["\r", `
`], !0, !1), yn = J("variation"), _n = U("(", !1), mn = U(")", !1), vn = J("game termination marker"), bn = U("1-0", !1), kn = U("0-1", !1), wn = U("1/2-1/2", !1), An = U("*", !1), In = J("whitespace"), tr = ie([" ", "	", "\r", `
`], !1, !1), Sn = function(l, f) {
    return Jn(l, f);
  }, En = function(l) {
    return Object.fromEntries(l);
  }, Cn = function(l, f) {
    return [l, f];
  }, Pn = function(l, f) {
    return { root: l, marker: f };
  }, qn = function(l, f) {
    return Xn(Yn(l), ...f.flat());
  }, xn = function(l, f, h, w, A) {
    return Zn(l, f, h, w, A);
  }, Tn = function(l) {
    return l;
  }, $n = function(l) {
    return l.replace(/[\r\n]+/g, " ");
  }, On = function(l) {
    return l.trim();
  }, Mn = function(l) {
    return l;
  }, Nn = function(l, f) {
    return { result: l, comment: f };
  }, u = e.peg$currPos | 0, Se = [{ line: 1, column: 1 }], te = u, et = e.peg$maxFailExpected || [], y = e.peg$silentFails | 0, je;
  if (e.startRule) {
    if (!(e.startRule in i))
      throw new Error(`Can't start parsing from rule "` + e.startRule + '".');
    s = i[e.startRule];
  }
  function U(l, f) {
    return { type: "literal", text: l, ignoreCase: f };
  }
  function ie(l, f, h) {
    return { type: "class", parts: l, inverted: f, ignoreCase: h };
  }
  function jn() {
    return { type: "end" };
  }
  function J(l) {
    return { type: "other", description: l };
  }
  function rr(l) {
    var f = Se[l], h;
    if (f)
      return f;
    if (l >= Se.length)
      h = Se.length - 1;
    else
      for (h = l; !Se[--h]; )
        ;
    for (f = Se[h], f = {
      line: f.line,
      column: f.column
    }; h < l; )
      t.charCodeAt(h) === 10 ? (f.line++, f.column = 1) : f.column++, h++;
    return Se[l] = f, f;
  }
  function nr(l, f, h) {
    var w = rr(l), A = rr(f), M = {
      source: n,
      start: {
        offset: l,
        line: w.line,
        column: w.column
      },
      end: {
        offset: f,
        line: A.line,
        column: A.column
      }
    };
    return M;
  }
  function k(l) {
    u < te || (u > te && (te = u, et = []), et.push(l));
  }
  function Rn(l, f, h) {
    return new $e(
      $e.buildMessage(l, f),
      l,
      f,
      h
    );
  }
  function ir() {
    var l, f, h;
    return l = u, f = Bn(), h = Un(), l = Sn(f, h), l;
  }
  function Bn() {
    var l, f, h;
    for (l = u, f = [], h = sr(); h !== r; )
      f.push(h), h = sr();
    return h = V(), l = En(f), l;
  }
  function sr() {
    var l, f, h, w, A, M, ve;
    return y++, l = u, V(), t.charCodeAt(u) === 91 ? (f = o, u++) : (f = r, y === 0 && k(Gr)), f !== r ? (V(), h = Dn(), h !== r ? (V(), t.charCodeAt(u) === 34 ? (w = a, u++) : (w = r, y === 0 && k(Qt)), w !== r ? (A = Ln(), t.charCodeAt(u) === 34 ? (M = a, u++) : (M = r, y === 0 && k(Qt)), M !== r ? (V(), t.charCodeAt(u) === 93 ? (ve = d, u++) : (ve = r, y === 0 && k(Yr)), ve !== r ? l = Cn(h, A) : (u = l, l = r)) : (u = l, l = r)) : (u = l, l = r)) : (u = l, l = r)) : (u = l, l = r), y--, l === r && y === 0 && k(Qr), l;
  }
  function Dn() {
    var l, f, h;
    if (y++, l = u, f = [], h = t.charAt(u), yt.test(h) ? u++ : (h = r, y === 0 && k(_t)), h !== r)
      for (; h !== r; )
        f.push(h), h = t.charAt(u), yt.test(h) ? u++ : (h = r, y === 0 && k(_t));
    else
      f = r;
    return f !== r ? l = t.substring(l, u) : l = f, y--, l === r && (f = r, y === 0 && k(Zr)), l;
  }
  function Ln() {
    var l, f, h;
    for (y++, l = u, f = [], h = t.charAt(u), Ut.test(h) ? u++ : (h = r, y === 0 && k(Gt)); h !== r; )
      f.push(h), h = t.charAt(u), Ut.test(h) ? u++ : (h = r, y === 0 && k(Gt));
    return l = t.substring(l, u), y--, f = r, y === 0 && k(Xr), l;
  }
  function Un() {
    var l, f, h;
    return l = u, f = or(), V(), h = Vn(), h === r && (h = null), V(), l = Pn(f, h), l;
  }
  function or() {
    var l, f, h, w;
    for (l = u, f = mt(), f === r && (f = null), h = [], w = ar(); w !== r; )
      h.push(w), w = ar();
    return l = qn(f, h), l;
  }
  function ar() {
    var l, f, h, w, A, M, ve, tt;
    if (l = u, V(), Kn(), V(), f = Fn(), f !== r) {
      for (h = zn(), h === r && (h = null), w = [], A = lr(); A !== r; )
        w.push(A), A = lr();
      for (A = V(), M = mt(), M === r && (M = null), ve = [], tt = cr(); tt !== r; )
        ve.push(tt), tt = cr();
      l = xn(f, h, w, M, ve);
    } else
      u = l, l = r;
    return l;
  }
  function Kn() {
    var l, f, h, w, A, M;
    for (y++, l = u, f = [], h = t.charAt(u), Xe.test(h) ? u++ : (h = r, y === 0 && k(Je)); h !== r; )
      f.push(h), h = t.charAt(u), Xe.test(h) ? u++ : (h = r, y === 0 && k(Je));
    if (t.charCodeAt(u) === 46 ? (h = g, u++) : (h = r, y === 0 && k(en)), h !== r) {
      for (w = V(), A = [], M = t.charAt(u), Kt.test(M) ? u++ : (M = r, y === 0 && k(Yt)); M !== r; )
        A.push(M), M = t.charAt(u), Kt.test(M) ? u++ : (M = r, y === 0 && k(Yt));
      f = [f, h, w, A], l = f;
    } else
      u = l, l = r;
    return y--, l === r && (f = r, y === 0 && k(Jr)), l;
  }
  function Fn() {
    var l, f, h, w, A, M;
    if (y++, l = u, f = u, t.substr(u, 5) === _ ? (h = _, u += 5) : (h = r, y === 0 && k(rn)), h === r && (t.substr(u, 3) === I ? (h = I, u += 3) : (h = r, y === 0 && k(nn)), h === r && (t.substr(u, 5) === p ? (h = p, u += 5) : (h = r, y === 0 && k(sn)), h === r && (t.substr(u, 3) === b ? (h = b, u += 3) : (h = r, y === 0 && k(on)), h === r))))
      if (h = u, w = t.charAt(u), yt.test(w) ? u++ : (w = r, y === 0 && k(_t)), w !== r) {
        if (A = [], M = t.charAt(u), Ft.test(M) ? u++ : (M = r, y === 0 && k(Zt)), M !== r)
          for (; M !== r; )
            A.push(M), M = t.charAt(u), Ft.test(M) ? u++ : (M = r, y === 0 && k(Zt));
        else
          A = r;
        A !== r ? (w = [w, A], h = w) : (u = h, h = r);
      } else
        u = h, h = r;
    return h !== r ? (w = t.charAt(u), Vr.test(w) ? u++ : (w = r, y === 0 && k(an)), w === r && (w = null), h = [h, w], f = h) : (u = f, f = r), f !== r ? l = t.substring(l, u) : l = f, y--, l === r && (f = r, y === 0 && k(tn)), l;
  }
  function zn() {
    var l, f, h;
    for (y++, l = u, f = [], h = t.charAt(u), zt.test(h) ? u++ : (h = r, y === 0 && k(Xt)); h !== r; )
      f.push(h), f.length >= 2 ? h = r : (h = t.charAt(u), zt.test(h) ? u++ : (h = r, y === 0 && k(Xt)));
    return f.length < 1 ? (u = l, l = r) : l = f, y--, l === r && (f = r, y === 0 && k(ln)), l;
  }
  function lr() {
    var l, f, h, w, A;
    if (y++, l = u, V(), t.charCodeAt(u) === 36 ? (f = T, u++) : (f = r, y === 0 && k(un)), f !== r) {
      if (h = u, w = [], A = t.charAt(u), Xe.test(A) ? u++ : (A = r, y === 0 && k(Je)), A !== r)
        for (; A !== r; )
          w.push(A), A = t.charAt(u), Xe.test(A) ? u++ : (A = r, y === 0 && k(Je));
      else
        w = r;
      w !== r ? h = t.substring(h, u) : h = w, h !== r ? l = Tn(h) : (u = l, l = r);
    } else
      u = l, l = r;
    return y--, l === r && y === 0 && k(cn), l;
  }
  function mt() {
    var l;
    return l = Hn(), l === r && (l = Wn()), l;
  }
  function Hn() {
    var l, f, h, w, A;
    if (y++, l = u, t.charCodeAt(u) === 123 ? (f = v, u++) : (f = r, y === 0 && k(hn)), f !== r) {
      for (h = u, w = [], A = t.charAt(u), Ht.test(A) ? u++ : (A = r, y === 0 && k(Jt)); A !== r; )
        w.push(A), A = t.charAt(u), Ht.test(A) ? u++ : (A = r, y === 0 && k(Jt));
      h = t.substring(h, u), t.charCodeAt(u) === 125 ? (w = O, u++) : (w = r, y === 0 && k(dn)), w !== r ? l = $n(h) : (u = l, l = r);
    } else
      u = l, l = r;
    return y--, l === r && (f = r, y === 0 && k(fn)), l;
  }
  function Wn() {
    var l, f, h, w, A;
    if (y++, l = u, t.charCodeAt(u) === 59 ? (f = R, u++) : (f = r, y === 0 && k(pn)), f !== r) {
      for (h = u, w = [], A = t.charAt(u), Wt.test(A) ? u++ : (A = r, y === 0 && k(er)); A !== r; )
        w.push(A), A = t.charAt(u), Wt.test(A) ? u++ : (A = r, y === 0 && k(er));
      h = t.substring(h, u), l = On(h);
    } else
      u = l, l = r;
    return y--, l === r && (f = r, y === 0 && k(gn)), l;
  }
  function cr() {
    var l, f, h, w;
    return y++, l = u, V(), t.charCodeAt(u) === 40 ? (f = W, u++) : (f = r, y === 0 && k(_n)), f !== r ? (h = or(), h !== r ? (V(), t.charCodeAt(u) === 41 ? (w = _e, u++) : (w = r, y === 0 && k(mn)), w !== r ? l = Mn(h) : (u = l, l = r)) : (u = l, l = r)) : (u = l, l = r), y--, l === r && y === 0 && k(yn), l;
  }
  function Vn() {
    var l, f, h;
    return y++, l = u, t.substr(u, 3) === Ze ? (f = Ze, u += 3) : (f = r, y === 0 && k(bn)), f === r && (t.substr(u, 3) === pt ? (f = pt, u += 3) : (f = r, y === 0 && k(kn)), f === r && (t.substr(u, 7) === me ? (f = me, u += 7) : (f = r, y === 0 && k(wn)), f === r && (t.charCodeAt(u) === 42 ? (f = Wr, u++) : (f = r, y === 0 && k(An))))), f !== r ? (V(), h = mt(), h === r && (h = null), l = Nn(f, h)) : (u = l, l = r), y--, l === r && (f = r, y === 0 && k(vn)), l;
  }
  function V() {
    var l, f;
    for (y++, l = [], f = t.charAt(u), Vt.test(f) ? u++ : (f = r, y === 0 && k(tr)); f !== r; )
      l.push(f), f = t.charAt(u), Vt.test(f) ? u++ : (f = r, y === 0 && k(tr));
    return y--, f = r, y === 0 && k(In), l;
  }
  if (je = s(), e.peg$library)
    return (
      /** @type {any} */
      {
        peg$result: je,
        peg$currPos: u,
        peg$FAILED: r,
        peg$maxFailExpected: et,
        peg$maxFailPos: te
      }
    );
  if (je !== r && u === t.length)
    return je;
  throw je !== r && u < t.length && k(jn()), Rn(
    et,
    te < t.length ? t.charAt(te) : null,
    te < t.length ? nr(te, te + 1) : nr(te, te)
  );
}
/**
 * @license
 * Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 */
const at = 0xffffffffffffffffn;
function bt(t, e) {
  return (t << e | t >> 64n - e) & 0xffffffffffffffffn;
}
function ur(t, e) {
  return t * e & at;
}
function ri(t) {
  return function() {
    let e = BigInt(t & at), r = BigInt(t >> 64n & at);
    const n = ur(bt(ur(e, 5n), 7n), 9n);
    return r ^= e, e = (bt(e, 24n) ^ r ^ r << 16n) & at, r = bt(r, 37n), t = r << 64n | e, n;
  };
}
const dt = ri(0xa187eb39cdcaed8f31c4b365b102e01en), ni = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => dt()))), ii = Array.from({ length: 8 }, () => dt()), si = Array.from({ length: 16 }, () => dt()), kt = dt(), z = "w", Z = "b", B = "p", qt = "n", lt = "b", Le = "r", pe = "q", L = "k", wt = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
class rt {
  constructor(e, r) {
    N(this, "color");
    N(this, "from");
    N(this, "to");
    N(this, "piece");
    N(this, "captured");
    N(this, "promotion");
    /**
     * @deprecated This field is deprecated and will be removed in version 2.0.0.
     * Please use move descriptor functions instead: `isCapture`, `isPromotion`,
     * `isEnPassant`, `isKingsideCastle`, `isQueensideCastle`, `isCastle`, and
     * `isBigPawn`
     */
    N(this, "flags");
    N(this, "san");
    N(this, "lan");
    N(this, "before");
    N(this, "after");
    const { color: n, piece: i, from: s, to: o, flags: a, captured: d, promotion: g } = r, _ = K(s), I = K(o);
    this.color = n, this.piece = i, this.from = _, this.to = I, this.san = e._moveToSan(r, e._moves({ legal: !0 })), this.lan = _ + I, this.before = e.fen(), e._makeMove(r), this.after = e.fen(), e._undoMove(), this.flags = "";
    for (const p in E)
      E[p] & a && (this.flags += be[p]);
    d && (this.captured = d), g && (this.promotion = g, this.lan += g);
  }
  isCapture() {
    return this.flags.indexOf(be.CAPTURE) > -1;
  }
  isPromotion() {
    return this.flags.indexOf(be.PROMOTION) > -1;
  }
  isEnPassant() {
    return this.flags.indexOf(be.EP_CAPTURE) > -1;
  }
  isKingsideCastle() {
    return this.flags.indexOf(be.KSIDE_CASTLE) > -1;
  }
  isQueensideCastle() {
    return this.flags.indexOf(be.QSIDE_CASTLE) > -1;
  }
  isBigPawn() {
    return this.flags.indexOf(be.BIG_PAWN) > -1;
  }
}
const F = -1, be = {
  NORMAL: "n",
  CAPTURE: "c",
  BIG_PAWN: "b",
  EP_CAPTURE: "e",
  PROMOTION: "p",
  KSIDE_CASTLE: "k",
  QSIDE_CASTLE: "q",
  NULL_MOVE: "-"
}, E = {
  NORMAL: 1,
  CAPTURE: 2,
  BIG_PAWN: 4,
  EP_CAPTURE: 8,
  PROMOTION: 16,
  KSIDE_CASTLE: 32,
  QSIDE_CASTLE: 64,
  NULL_MOVE: 128
}, xt = {
  Event: "?",
  Site: "?",
  Date: "????.??.??",
  Round: "?",
  White: "?",
  Black: "?",
  Result: "*"
}, oi = {
  WhiteTitle: null,
  BlackTitle: null,
  WhiteElo: null,
  BlackElo: null,
  WhiteUSCF: null,
  BlackUSCF: null,
  WhiteNA: null,
  BlackNA: null,
  WhiteType: null,
  BlackType: null,
  EventDate: null,
  EventSponsor: null,
  Section: null,
  Stage: null,
  Board: null,
  Opening: null,
  Variation: null,
  SubVariation: null,
  ECO: null,
  NIC: null,
  Time: null,
  UTCTime: null,
  UTCDate: null,
  TimeControl: null,
  SetUp: null,
  FEN: null,
  Termination: null,
  Annotator: null,
  Mode: null,
  PlyCount: null
}, ai = {
  ...xt,
  ...oi
}, S = {
  a8: 0,
  b8: 1,
  c8: 2,
  d8: 3,
  e8: 4,
  f8: 5,
  g8: 6,
  h8: 7,
  a7: 16,
  b7: 17,
  c7: 18,
  d7: 19,
  e7: 20,
  f7: 21,
  g7: 22,
  h7: 23,
  a6: 32,
  b6: 33,
  c6: 34,
  d6: 35,
  e6: 36,
  f6: 37,
  g6: 38,
  h6: 39,
  a5: 48,
  b5: 49,
  c5: 50,
  d5: 51,
  e5: 52,
  f5: 53,
  g5: 54,
  h5: 55,
  a4: 64,
  b4: 65,
  c4: 66,
  d4: 67,
  e4: 68,
  f4: 69,
  g4: 70,
  h4: 71,
  a3: 80,
  b3: 81,
  c3: 82,
  d3: 83,
  e3: 84,
  f3: 85,
  g3: 86,
  h3: 87,
  a2: 96,
  b2: 97,
  c2: 98,
  d2: 99,
  e2: 100,
  f2: 101,
  g2: 102,
  h2: 103,
  a1: 112,
  b1: 113,
  c1: 114,
  d1: 115,
  e1: 116,
  f1: 117,
  g1: 118,
  h1: 119
}, At = {
  b: [16, 32, 17, 15],
  w: [-16, -32, -17, -15]
}, fr = {
  n: [-18, -33, -31, -14, 18, 33, 31, 14],
  b: [-17, -15, 17, 15],
  r: [-16, 1, 16, -1],
  q: [-17, -16, -15, 1, 17, 16, 15, -1],
  k: [-17, -16, -15, 1, 17, 16, 15, -1]
}, li = [
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  24,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  2,
  24,
  2,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  2,
  53,
  56,
  53,
  2,
  0,
  0,
  0,
  0,
  0,
  0,
  24,
  24,
  24,
  24,
  24,
  24,
  56,
  0,
  56,
  24,
  24,
  24,
  24,
  24,
  24,
  0,
  0,
  0,
  0,
  0,
  0,
  2,
  53,
  56,
  53,
  2,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  2,
  24,
  2,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  24,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  0,
  0,
  20
], ci = [
  17,
  0,
  0,
  0,
  0,
  0,
  0,
  16,
  0,
  0,
  0,
  0,
  0,
  0,
  15,
  0,
  0,
  17,
  0,
  0,
  0,
  0,
  0,
  16,
  0,
  0,
  0,
  0,
  0,
  15,
  0,
  0,
  0,
  0,
  17,
  0,
  0,
  0,
  0,
  16,
  0,
  0,
  0,
  0,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  17,
  0,
  0,
  0,
  16,
  0,
  0,
  0,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  17,
  0,
  0,
  16,
  0,
  0,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  17,
  0,
  16,
  0,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  17,
  16,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  0,
  -1,
  -1,
  -1,
  -1,
  -1,
  -1,
  -1,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  -16,
  -17,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  0,
  -16,
  0,
  -17,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  0,
  0,
  -16,
  0,
  0,
  -17,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  0,
  0,
  0,
  -16,
  0,
  0,
  0,
  -17,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  0,
  0,
  0,
  0,
  -16,
  0,
  0,
  0,
  0,
  -17,
  0,
  0,
  0,
  0,
  -15,
  0,
  0,
  0,
  0,
  0,
  -16,
  0,
  0,
  0,
  0,
  0,
  -17,
  0,
  0,
  -15,
  0,
  0,
  0,
  0,
  0,
  0,
  -16,
  0,
  0,
  0,
  0,
  0,
  0,
  -17
], ui = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 }, fi = "pnbrqkPNBRQK", hr = [qt, lt, Le, pe], hi = 7, di = 6, gi = 1, pi = 0, nt = {
  [L]: E.KSIDE_CASTLE,
  [pe]: E.QSIDE_CASTLE
}, fe = {
  w: [
    { square: S.a1, flag: E.QSIDE_CASTLE },
    { square: S.h1, flag: E.KSIDE_CASTLE }
  ],
  b: [
    { square: S.a8, flag: E.QSIDE_CASTLE },
    { square: S.h8, flag: E.KSIDE_CASTLE }
  ]
}, yi = { b: gi, w: di }, It = "--";
function Ae(t) {
  return t >> 4;
}
function Ve(t) {
  return t & 15;
}
function Cr(t) {
  return "0123456789".indexOf(t) !== -1;
}
function K(t) {
  const e = Ve(t), r = Ae(t);
  return "abcdefgh".substring(e, e + 1) + "87654321".substring(r, r + 1);
}
function Re(t) {
  return t === z ? Z : z;
}
function _i(t) {
  const e = t.split(/\s+/);
  if (e.length !== 6)
    return {
      ok: !1,
      error: "Invalid FEN: must contain six space-delimited fields"
    };
  const r = parseInt(e[5], 10);
  if (isNaN(r) || r <= 0)
    return {
      ok: !1,
      error: "Invalid FEN: move number must be a positive integer"
    };
  const n = parseInt(e[4], 10);
  if (isNaN(n) || n < 0)
    return {
      ok: !1,
      error: "Invalid FEN: half move counter number must be a non-negative integer"
    };
  if (!/^(-|[abcdefgh][36])$/.test(e[3]))
    return { ok: !1, error: "Invalid FEN: en-passant square is invalid" };
  if (/[^kKqQ-]/.test(e[2]))
    return { ok: !1, error: "Invalid FEN: castling availability is invalid" };
  if (!/^(w|b)$/.test(e[1]))
    return { ok: !1, error: "Invalid FEN: side-to-move is invalid" };
  const i = e[0].split("/");
  if (i.length !== 8)
    return {
      ok: !1,
      error: "Invalid FEN: piece data does not contain 8 '/'-delimited rows"
    };
  for (let o = 0; o < i.length; o++) {
    let a = 0, d = !1;
    for (let g = 0; g < i[o].length; g++)
      if (Cr(i[o][g])) {
        if (d)
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (consecutive number)"
          };
        a += parseInt(i[o][g], 10), d = !0;
      } else {
        if (!/^[prnbqkPRNBQK]$/.test(i[o][g]))
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (invalid piece)"
          };
        a += 1, d = !1;
      }
    if (a !== 8)
      return {
        ok: !1,
        error: "Invalid FEN: piece data is invalid (too many squares in rank)"
      };
  }
  if (e[3][1] == "3" && e[1] == "w" || e[3][1] == "6" && e[1] == "b")
    return { ok: !1, error: "Invalid FEN: illegal en-passant square" };
  const s = [
    { color: "white", regex: /K/g },
    { color: "black", regex: /k/g }
  ];
  for (const { color: o, regex: a } of s) {
    if (!a.test(e[0]))
      return { ok: !1, error: `Invalid FEN: missing ${o} king` };
    if ((e[0].match(a) || []).length > 1)
      return { ok: !1, error: `Invalid FEN: too many ${o} kings` };
  }
  return Array.from(i[0] + i[7]).some((o) => o.toUpperCase() === "P") ? {
    ok: !1,
    error: "Invalid FEN: some pawns are on the edge rows"
  } : { ok: !0 };
}
function mi(t, e) {
  const r = t.from, n = t.to, i = t.piece;
  let s = 0, o = 0, a = 0;
  for (let d = 0, g = e.length; d < g; d++) {
    const _ = e[d].from, I = e[d].to, p = e[d].piece;
    i === p && r !== _ && n === I && (s++, Ae(r) === Ae(_) && o++, Ve(r) === Ve(_) && a++);
  }
  return s > 0 ? o > 0 && a > 0 ? K(r) : a > 0 ? K(r).charAt(1) : K(r).charAt(0) : "";
}
function he(t, e, r, n, i, s = void 0, o = E.NORMAL) {
  const a = Ae(n);
  if (i === B && (a === hi || a === pi))
    for (let d = 0; d < hr.length; d++) {
      const g = hr[d];
      t.push({
        color: e,
        from: r,
        to: n,
        piece: i,
        captured: s,
        promotion: g,
        flags: o | E.PROMOTION
      });
    }
  else
    t.push({
      color: e,
      from: r,
      to: n,
      piece: i,
      captured: s,
      flags: o
    });
}
function dr(t) {
  let e = t.charAt(0);
  return e >= "a" && e <= "h" ? t.match(/[a-h]\d.*[a-h]\d/) ? void 0 : B : (e = e.toLowerCase(), e === "o" ? L : e);
}
function St(t) {
  return t.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
}
class vi {
  constructor(e = wt, { skipValidation: r = !1 } = {}) {
    N(this, "_board", new Array(128));
    N(this, "_turn", z);
    N(this, "_header", {});
    N(this, "_kings", { w: F, b: F });
    N(this, "_epSquare", -1);
    N(this, "_halfMoves", 0);
    N(this, "_moveNumber", 0);
    N(this, "_history", []);
    N(this, "_comments", {});
    N(this, "_castling", { w: 0, b: 0 });
    N(this, "_hash", 0n);
    // tracks number of times a position has been seen for repetition checking
    N(this, "_positionCount", /* @__PURE__ */ new Map());
    this.load(e, { skipValidation: r });
  }
  clear({ preserveHeaders: e = !1 } = {}) {
    this._board = new Array(128), this._kings = { w: F, b: F }, this._turn = z, this._castling = { w: 0, b: 0 }, this._epSquare = F, this._halfMoves = 0, this._moveNumber = 1, this._history = [], this._comments = {}, this._header = e ? this._header : { ...ai }, this._hash = this._computeHash(), this._positionCount = /* @__PURE__ */ new Map(), this._header.SetUp = null, this._header.FEN = null;
  }
  load(e, { skipValidation: r = !1, preserveHeaders: n = !1 } = {}) {
    let i = e.split(/\s+/);
    if (i.length >= 2 && i.length < 6) {
      const a = ["-", "-", "0", "1"];
      e = i.concat(a.slice(-(6 - i.length))).join(" ");
    }
    if (i = e.split(/\s+/), !r) {
      const { ok: a, error: d } = _i(e);
      if (!a)
        throw new Error(d);
    }
    const s = i[0];
    let o = 0;
    this.clear({ preserveHeaders: n });
    for (let a = 0; a < s.length; a++) {
      const d = s.charAt(a);
      if (d === "/")
        o += 8;
      else if (Cr(d))
        o += parseInt(d, 10);
      else {
        const g = d < "a" ? z : Z;
        this._put({ type: d.toLowerCase(), color: g }, K(o)), o++;
      }
    }
    this._turn = i[1], i[2].indexOf("K") > -1 && (this._castling.w |= E.KSIDE_CASTLE), i[2].indexOf("Q") > -1 && (this._castling.w |= E.QSIDE_CASTLE), i[2].indexOf("k") > -1 && (this._castling.b |= E.KSIDE_CASTLE), i[2].indexOf("q") > -1 && (this._castling.b |= E.QSIDE_CASTLE), this._epSquare = i[3] === "-" ? F : S[i[3]], this._halfMoves = parseInt(i[4], 10), this._moveNumber = parseInt(i[5], 10), this._hash = this._computeHash(), this._updateSetup(e), this._incPositionCount();
  }
  fen({ forceEnpassantSquare: e = !1 } = {}) {
    let r = 0, n = "";
    for (let o = S.a8; o <= S.h1; o++) {
      if (this._board[o]) {
        r > 0 && (n += r, r = 0);
        const { color: a, type: d } = this._board[o];
        n += a === z ? d.toUpperCase() : d.toLowerCase();
      } else
        r++;
      o + 1 & 136 && (r > 0 && (n += r), o !== S.h1 && (n += "/"), r = 0, o += 8);
    }
    let i = "";
    this._castling[z] & E.KSIDE_CASTLE && (i += "K"), this._castling[z] & E.QSIDE_CASTLE && (i += "Q"), this._castling[Z] & E.KSIDE_CASTLE && (i += "k"), this._castling[Z] & E.QSIDE_CASTLE && (i += "q"), i = i || "-";
    let s = "-";
    if (this._epSquare !== F)
      if (e)
        s = K(this._epSquare);
      else {
        const o = this._epSquare + (this._turn === z ? 16 : -16), a = [o + 1, o - 1];
        for (const d of a) {
          if (d & 136)
            continue;
          const g = this._turn;
          if (this._board[d]?.color === g && this._board[d]?.type === B) {
            this._makeMove({
              color: g,
              from: d,
              to: this._epSquare,
              piece: B,
              captured: B,
              flags: E.EP_CAPTURE
            });
            const _ = !this._isKingAttacked(g);
            if (this._undoMove(), _) {
              s = K(this._epSquare);
              break;
            }
          }
        }
      }
    return [
      n,
      this._turn,
      i,
      s,
      this._halfMoves,
      this._moveNumber
    ].join(" ");
  }
  _pieceKey(e) {
    if (!this._board[e])
      return 0n;
    const { color: r, type: n } = this._board[e], i = {
      w: 0,
      b: 1
    }[r], s = {
      p: 0,
      n: 1,
      b: 2,
      r: 3,
      q: 4,
      k: 5
    }[n];
    return ni[i][s][e];
  }
  _epKey() {
    return this._epSquare === F ? 0n : ii[this._epSquare & 7];
  }
  _castlingKey() {
    const e = this._castling.w >> 5 | this._castling.b >> 3;
    return si[e];
  }
  _computeHash() {
    let e = 0n;
    for (let r = S.a8; r <= S.h1; r++) {
      if (r & 136) {
        r += 7;
        continue;
      }
      this._board[r] && (e ^= this._pieceKey(r));
    }
    return e ^= this._epKey(), e ^= this._castlingKey(), this._turn === "b" && (e ^= kt), e;
  }
  /*
   * Called when the initial board setup is changed with put() or remove().
   * modifies the SetUp and FEN properties of the header object. If the FEN
   * is equal to the default position, the SetUp and FEN are deleted the setup
   * is only updated if history.length is zero, ie moves haven't been made.
   */
  _updateSetup(e) {
    this._history.length > 0 || (e !== wt ? (this._header.SetUp = "1", this._header.FEN = e) : (this._header.SetUp = null, this._header.FEN = null));
  }
  reset() {
    this.load(wt);
  }
  get(e) {
    return this._board[S[e]];
  }
  findPiece(e) {
    const r = [];
    for (let n = S.a8; n <= S.h1; n++) {
      if (n & 136) {
        n += 7;
        continue;
      }
      !this._board[n] || this._board[n]?.color !== e.color || this._board[n].color === e.color && this._board[n].type === e.type && r.push(K(n));
    }
    return r;
  }
  put({ type: e, color: r }, n) {
    return this._put({ type: e, color: r }, n) ? (this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), !0) : !1;
  }
  _set(e, r) {
    this._hash ^= this._pieceKey(e), this._board[e] = r, this._hash ^= this._pieceKey(e);
  }
  _put({ type: e, color: r }, n) {
    if (fi.indexOf(e.toLowerCase()) === -1 || !(n in S))
      return !1;
    const i = S[n];
    if (e == L && !(this._kings[r] == F || this._kings[r] == i))
      return !1;
    const s = this._board[i];
    return s && s.type === L && (this._kings[s.color] = F), this._set(i, { type: e, color: r }), e === L && (this._kings[r] = i), !0;
  }
  _clear(e) {
    this._hash ^= this._pieceKey(e), delete this._board[e];
  }
  remove(e) {
    const r = this.get(e);
    return this._clear(S[e]), r && r.type === L && (this._kings[r.color] = F), this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), r;
  }
  _updateCastlingRights() {
    this._hash ^= this._castlingKey();
    const e = this._board[S.e1]?.type === L && this._board[S.e1]?.color === z, r = this._board[S.e8]?.type === L && this._board[S.e8]?.color === Z;
    (!e || this._board[S.a1]?.type !== Le || this._board[S.a1]?.color !== z) && (this._castling.w &= -65), (!e || this._board[S.h1]?.type !== Le || this._board[S.h1]?.color !== z) && (this._castling.w &= -33), (!r || this._board[S.a8]?.type !== Le || this._board[S.a8]?.color !== Z) && (this._castling.b &= -65), (!r || this._board[S.h8]?.type !== Le || this._board[S.h8]?.color !== Z) && (this._castling.b &= -33), this._hash ^= this._castlingKey();
  }
  _updateEnPassantSquare() {
    if (this._epSquare === F)
      return;
    const e = this._epSquare + (this._turn === z ? -16 : 16), r = this._epSquare + (this._turn === z ? 16 : -16), n = [r + 1, r - 1];
    if (this._board[e] !== null || this._board[this._epSquare] !== null || this._board[r]?.color !== Re(this._turn) || this._board[r]?.type !== B) {
      this._hash ^= this._epKey(), this._epSquare = F;
      return;
    }
    const i = (s) => !(s & 136) && this._board[s]?.color === this._turn && this._board[s]?.type === B;
    n.some(i) || (this._hash ^= this._epKey(), this._epSquare = F);
  }
  _attacked(e, r, n) {
    const i = [];
    for (let s = S.a8; s <= S.h1; s++) {
      if (s & 136) {
        s += 7;
        continue;
      }
      if (this._board[s] === void 0 || this._board[s].color !== e)
        continue;
      const o = this._board[s], a = s - r;
      if (a === 0)
        continue;
      const d = a + 119;
      if (li[d] & ui[o.type]) {
        if (o.type === B) {
          if (a > 0 && o.color === z || a <= 0 && o.color === Z)
            if (n)
              i.push(K(s));
            else
              return !0;
          continue;
        }
        if (o.type === "n" || o.type === "k")
          if (n) {
            i.push(K(s));
            continue;
          } else
            return !0;
        const g = ci[d];
        let _ = s + g, I = !1;
        for (; _ !== r; ) {
          if (this._board[_] != null) {
            I = !0;
            break;
          }
          _ += g;
        }
        if (!I)
          if (n) {
            i.push(K(s));
            continue;
          } else
            return !0;
      }
    }
    return n ? i : !1;
  }
  attackers(e, r) {
    return r ? this._attacked(r, S[e], !0) : this._attacked(this._turn, S[e], !0);
  }
  _isKingAttacked(e) {
    const r = this._kings[e];
    return r === -1 ? !1 : this._attacked(Re(e), r);
  }
  hash() {
    return this._hash.toString(16);
  }
  isAttacked(e, r) {
    return this._attacked(r, S[e]);
  }
  isCheck() {
    return this._isKingAttacked(this._turn);
  }
  inCheck() {
    return this.isCheck();
  }
  isCheckmate() {
    return this.isCheck() && this._moves().length === 0;
  }
  isStalemate() {
    return !this.isCheck() && this._moves().length === 0;
  }
  isInsufficientMaterial() {
    const e = {
      b: 0,
      n: 0,
      r: 0,
      q: 0,
      k: 0,
      p: 0
    }, r = [];
    let n = 0, i = 0;
    for (let s = S.a8; s <= S.h1; s++) {
      if (i = (i + 1) % 2, s & 136) {
        s += 7;
        continue;
      }
      const o = this._board[s];
      o && (e[o.type] = o.type in e ? e[o.type] + 1 : 1, o.type === lt && r.push(i), n++);
    }
    if (n === 2)
      return !0;
    if (
      // k vs. kn .... or .... k vs. kb
      n === 3 && (e[lt] === 1 || e[qt] === 1)
    )
      return !0;
    if (n === e[lt] + 2) {
      let s = 0;
      const o = r.length;
      for (let a = 0; a < o; a++)
        s += r[a];
      if (s === 0 || s === o)
        return !0;
    }
    return !1;
  }
  isThreefoldRepetition() {
    return this._getPositionCount(this._hash) >= 3;
  }
  isDrawByFiftyMoves() {
    return this._halfMoves >= 100;
  }
  isDraw() {
    return this.isDrawByFiftyMoves() || this.isStalemate() || this.isInsufficientMaterial() || this.isThreefoldRepetition();
  }
  isGameOver() {
    return this.isCheckmate() || this.isDraw();
  }
  moves({ verbose: e = !1, square: r = void 0, piece: n = void 0 } = {}) {
    const i = this._moves({ square: r, piece: n });
    return e ? i.map((s) => new rt(this, s)) : i.map((s) => this._moveToSan(s, i));
  }
  _moves({ legal: e = !0, piece: r = void 0, square: n = void 0 } = {}) {
    const i = n ? n.toLowerCase() : void 0, s = r?.toLowerCase(), o = [], a = this._turn, d = Re(a);
    let g = S.a8, _ = S.h1, I = !1;
    if (i)
      if (i in S)
        g = _ = S[i], I = !0;
      else
        return [];
    for (let b = g; b <= _; b++) {
      if (b & 136) {
        b += 7;
        continue;
      }
      if (!this._board[b] || this._board[b].color === d)
        continue;
      const { type: T } = this._board[b];
      let v;
      if (T === B) {
        if (s && s !== T)
          continue;
        v = b + At[a][0], this._board[v] || (he(o, a, b, v, B), v = b + At[a][1], yi[a] === Ae(b) && !this._board[v] && he(o, a, b, v, B, void 0, E.BIG_PAWN));
        for (let O = 2; O < 4; O++)
          v = b + At[a][O], !(v & 136) && (this._board[v]?.color === d ? he(o, a, b, v, B, this._board[v].type, E.CAPTURE) : v === this._epSquare && he(o, a, b, v, B, B, E.EP_CAPTURE));
      } else {
        if (s && s !== T)
          continue;
        for (let O = 0, R = fr[T].length; O < R; O++) {
          const W = fr[T][O];
          for (v = b; v += W, !(v & 136); ) {
            if (!this._board[v])
              he(o, a, b, v, T);
            else {
              if (this._board[v].color === a)
                break;
              he(o, a, b, v, T, this._board[v].type, E.CAPTURE);
              break;
            }
            if (T === qt || T === L)
              break;
          }
        }
      }
    }
    if ((s === void 0 || s === L) && (!I || _ === this._kings[a])) {
      if (this._castling[a] & E.KSIDE_CASTLE) {
        const b = this._kings[a], T = b + 2;
        !this._board[b + 1] && !this._board[T] && !this._attacked(d, this._kings[a]) && !this._attacked(d, b + 1) && !this._attacked(d, T) && he(o, a, this._kings[a], T, L, void 0, E.KSIDE_CASTLE);
      }
      if (this._castling[a] & E.QSIDE_CASTLE) {
        const b = this._kings[a], T = b - 2;
        !this._board[b - 1] && !this._board[b - 2] && !this._board[b - 3] && !this._attacked(d, this._kings[a]) && !this._attacked(d, b - 1) && !this._attacked(d, T) && he(o, a, this._kings[a], T, L, void 0, E.QSIDE_CASTLE);
      }
    }
    if (!e || this._kings[a] === -1)
      return o;
    const p = [];
    for (let b = 0, T = o.length; b < T; b++)
      this._makeMove(o[b]), this._isKingAttacked(a) || p.push(o[b]), this._undoMove();
    return p;
  }
  move(e, { strict: r = !1 } = {}) {
    let n = null;
    if (typeof e == "string")
      n = this._moveFromSan(e, r);
    else if (e === null)
      n = this._moveFromSan(It, r);
    else if (typeof e == "object") {
      const s = this._moves();
      for (let o = 0, a = s.length; o < a; o++)
        if (e.from === K(s[o].from) && e.to === K(s[o].to) && (!("promotion" in s[o]) || e.promotion === s[o].promotion)) {
          n = s[o];
          break;
        }
    }
    if (!n)
      throw typeof e == "string" ? new Error(`Invalid move: ${e}`) : new Error(`Invalid move: ${JSON.stringify(e)}`);
    if (this.isCheck() && n.flags & E.NULL_MOVE)
      throw new Error("Null move not allowed when in check");
    const i = new rt(this, n);
    return this._makeMove(n), this._incPositionCount(), i;
  }
  _push(e) {
    this._history.push({
      move: e,
      kings: { b: this._kings.b, w: this._kings.w },
      turn: this._turn,
      castling: { b: this._castling.b, w: this._castling.w },
      epSquare: this._epSquare,
      halfMoves: this._halfMoves,
      moveNumber: this._moveNumber
    });
  }
  _movePiece(e, r) {
    this._hash ^= this._pieceKey(e), this._board[r] = this._board[e], delete this._board[e], this._hash ^= this._pieceKey(r);
  }
  _makeMove(e) {
    const r = this._turn, n = Re(r);
    if (this._push(e), e.flags & E.NULL_MOVE) {
      r === Z && this._moveNumber++, this._halfMoves++, this._turn = n, this._epSquare = F;
      return;
    }
    if (this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), e.captured && (this._hash ^= this._pieceKey(e.to)), this._movePiece(e.from, e.to), e.flags & E.EP_CAPTURE && (this._turn === Z ? this._clear(e.to - 16) : this._clear(e.to + 16)), e.promotion && (this._clear(e.to), this._set(e.to, { type: e.promotion, color: r })), this._board[e.to].type === L) {
      if (this._kings[r] = e.to, e.flags & E.KSIDE_CASTLE) {
        const i = e.to - 1, s = e.to + 1;
        this._movePiece(s, i);
      } else if (e.flags & E.QSIDE_CASTLE) {
        const i = e.to + 1, s = e.to - 2;
        this._movePiece(s, i);
      }
      this._castling[r] = 0;
    }
    if (this._castling[r]) {
      for (let i = 0, s = fe[r].length; i < s; i++)
        if (e.from === fe[r][i].square && this._castling[r] & fe[r][i].flag) {
          this._castling[r] ^= fe[r][i].flag;
          break;
        }
    }
    if (this._castling[n]) {
      for (let i = 0, s = fe[n].length; i < s; i++)
        if (e.to === fe[n][i].square && this._castling[n] & fe[n][i].flag) {
          this._castling[n] ^= fe[n][i].flag;
          break;
        }
    }
    if (this._hash ^= this._castlingKey(), e.flags & E.BIG_PAWN) {
      let i;
      r === Z ? i = e.to - 16 : i = e.to + 16, !(e.to - 1 & 136) && this._board[e.to - 1]?.type === B && this._board[e.to - 1]?.color === n || !(e.to + 1 & 136) && this._board[e.to + 1]?.type === B && this._board[e.to + 1]?.color === n ? (this._epSquare = i, this._hash ^= this._epKey()) : this._epSquare = F;
    } else
      this._epSquare = F;
    e.piece === B ? this._halfMoves = 0 : e.flags & (E.CAPTURE | E.EP_CAPTURE) ? this._halfMoves = 0 : this._halfMoves++, r === Z && this._moveNumber++, this._turn = n, this._hash ^= kt;
  }
  undo() {
    const e = this._hash, r = this._undoMove();
    if (r) {
      const n = new rt(this, r);
      return this._decPositionCount(e), n;
    }
    return null;
  }
  _undoMove() {
    const e = this._history.pop();
    if (e === void 0)
      return null;
    this._hash ^= this._epKey(), this._hash ^= this._castlingKey();
    const r = e.move;
    this._kings = e.kings, this._turn = e.turn, this._castling = e.castling, this._epSquare = e.epSquare, this._halfMoves = e.halfMoves, this._moveNumber = e.moveNumber, this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), this._hash ^= kt;
    const n = this._turn, i = Re(n);
    if (r.flags & E.NULL_MOVE)
      return r;
    if (this._movePiece(r.to, r.from), r.piece && (this._clear(r.from), this._set(r.from, { type: r.piece, color: n })), r.captured)
      if (r.flags & E.EP_CAPTURE) {
        let s;
        n === Z ? s = r.to - 16 : s = r.to + 16, this._set(s, { type: B, color: i });
      } else
        this._set(r.to, { type: r.captured, color: i });
    if (r.flags & (E.KSIDE_CASTLE | E.QSIDE_CASTLE)) {
      let s, o;
      r.flags & E.KSIDE_CASTLE ? (s = r.to + 1, o = r.to - 1) : (s = r.to - 2, o = r.to + 1), this._movePiece(o, s);
    }
    return r;
  }
  pgn({ newline: e = `
`, maxWidth: r = 0 } = {}) {
    const n = [];
    let i = !1;
    for (const p in this._header)
      this._header[p] && n.push(`[${p} "${this._header[p]}"]` + e), i = !0;
    i && this._history.length && n.push(e);
    const s = (p) => {
      const b = this._comments[this.fen()];
      if (typeof b < "u") {
        const T = p.length > 0 ? " " : "";
        p = `${p}${T}{${b}}`;
      }
      return p;
    }, o = [];
    for (; this._history.length > 0; )
      o.push(this._undoMove());
    const a = [];
    let d = "";
    for (o.length === 0 && a.push(s("")); o.length > 0; ) {
      d = s(d);
      const p = o.pop();
      if (!p)
        break;
      if (!this._history.length && p.color === "b") {
        const b = `${this._moveNumber}. ...`;
        d = d ? `${d} ${b}` : b;
      } else p.color === "w" && (d.length && a.push(d), d = this._moveNumber + ".");
      d = d + " " + this._moveToSan(p, this._moves({ legal: !0 })), this._makeMove(p);
    }
    if (d.length && a.push(s(d)), a.push(this._header.Result || "*"), r === 0)
      return n.join("") + a.join(" ");
    const g = function() {
      return n.length > 0 && n[n.length - 1] === " " ? (n.pop(), !0) : !1;
    }, _ = function(p, b) {
      for (const T of b.split(" "))
        if (T) {
          if (p + T.length > r) {
            for (; g(); )
              p--;
            n.push(e), p = 0;
          }
          n.push(T), p += T.length, n.push(" "), p++;
        }
      return g() && p--, p;
    };
    let I = 0;
    for (let p = 0; p < a.length; p++) {
      if (I + a[p].length > r && a[p].includes("{")) {
        I = _(I, a[p]);
        continue;
      }
      I + a[p].length > r && p !== 0 ? (n[n.length - 1] === " " && n.pop(), n.push(e), I = 0) : p !== 0 && (n.push(" "), I++), n.push(a[p]), I += a[p].length;
    }
    return n.join("");
  }
  /**
   * @deprecated Use `setHeader` and `getHeaders` instead. This method will return null header tags (which is not what you want)
   */
  header(...e) {
    for (let r = 0; r < e.length; r += 2)
      typeof e[r] == "string" && typeof e[r + 1] == "string" && (this._header[e[r]] = e[r + 1]);
    return this._header;
  }
  // TODO: value validation per spec
  setHeader(e, r) {
    return this._header[e] = r ?? xt[e] ?? null, this.getHeaders();
  }
  removeHeader(e) {
    return e in this._header ? (this._header[e] = xt[e] || null, !0) : !1;
  }
  // return only non-null headers (omit placemarker nulls)
  getHeaders() {
    const e = {};
    for (const [r, n] of Object.entries(this._header))
      n !== null && (e[r] = n);
    return e;
  }
  loadPgn(e, { strict: r = !1, newlineChar: n = `\r?
` } = {}) {
    n !== `\r?
` && (e = e.replace(new RegExp(n, "g"), `
`));
    const i = ti(e);
    this.reset();
    const s = i.headers;
    let o = "";
    for (const g in s)
      g.toLowerCase() === "fen" && (o = s[g]), this.header(g, s[g]);
    if (!r)
      o && this.load(o, { preserveHeaders: !0 });
    else if (s.SetUp === "1") {
      if (!("FEN" in s))
        throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
      this.load(s.FEN, { preserveHeaders: !0 });
    }
    let a = i.root;
    for (; a; ) {
      if (a.move) {
        const g = this._moveFromSan(a.move, r);
        if (g == null)
          throw new Error(`Invalid move in PGN: ${a.move}`);
        this._makeMove(g), this._incPositionCount();
      }
      a.comment !== void 0 && (this._comments[this.fen()] = a.comment), a = a.variations[0];
    }
    const d = i.result;
    d && Object.keys(this._header).length && this._header.Result !== d && this.setHeader("Result", d);
  }
  /*
   * Convert a move from 0x88 coordinates to Standard Algebraic Notation
   * (SAN)
   *
   * @param {boolean} strict Use the strict SAN parser. It will throw errors
   * on overly disambiguated moves (see below):
   *
   * r1bqkbnr/ppp2ppp/2n5/1B1pP3/4P3/8/PPPP2PP/RNBQK1NR b KQkq - 2 4
   * 4. ... Nge7 is overly disambiguated because the knight on c6 is pinned
   * 4. ... Ne7 is technically the valid SAN
   */
  _moveToSan(e, r) {
    let n = "";
    if (e.flags & E.KSIDE_CASTLE)
      n = "O-O";
    else if (e.flags & E.QSIDE_CASTLE)
      n = "O-O-O";
    else {
      if (e.flags & E.NULL_MOVE)
        return It;
      if (e.piece !== B) {
        const i = mi(e, r);
        n += e.piece.toUpperCase() + i;
      }
      e.flags & (E.CAPTURE | E.EP_CAPTURE) && (e.piece === B && (n += K(e.from)[0]), n += "x"), n += K(e.to), e.promotion && (n += "=" + e.promotion.toUpperCase());
    }
    return this._makeMove(e), this.isCheck() && (this.isCheckmate() ? n += "#" : n += "+"), this._undoMove(), n;
  }
  // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
  _moveFromSan(e, r = !1) {
    let n = St(e);
    if (r || (n === "0-0" ? n = "O-O" : n === "0-0-0" && (n = "O-O-O")), n == It)
      return {
        color: this._turn,
        from: 0,
        to: 0,
        piece: "k",
        flags: E.NULL_MOVE
      };
    let i = dr(n), s = this._moves({ legal: !0, piece: i });
    for (let p = 0, b = s.length; p < b; p++)
      if (n === St(this._moveToSan(s[p], s)))
        return s[p];
    if (r)
      return null;
    let o, a, d, g, _, I = !1;
    if (a = n.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/), a ? (o = a[1], d = a[2], g = a[3], _ = a[4], d.length == 1 && (I = !0)) : (a = n.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/), a && (o = a[1], d = a[2], g = a[3], _ = a[4], d.length == 1 && (I = !0))), i = dr(n), s = this._moves({
      legal: !0,
      piece: o || i
    }), !g)
      return null;
    for (let p = 0, b = s.length; p < b; p++)
      if (d) {
        if ((!o || o.toLowerCase() == s[p].piece) && S[d] == s[p].from && S[g] == s[p].to && (!_ || _.toLowerCase() == s[p].promotion))
          return s[p];
        if (I) {
          const T = K(s[p].from);
          if ((!o || o.toLowerCase() == s[p].piece) && S[g] == s[p].to && (d == T[0] || d == T[1]) && (!_ || _.toLowerCase() == s[p].promotion))
            return s[p];
        }
      } else if (n === St(this._moveToSan(s[p], s)).replace("x", ""))
        return s[p];
    return null;
  }
  ascii() {
    let e = `   +------------------------+
`;
    for (let r = S.a8; r <= S.h1; r++) {
      if (Ve(r) === 0 && (e += " " + "87654321"[Ae(r)] + " |"), this._board[r]) {
        const n = this._board[r].type, s = this._board[r].color === z ? n.toUpperCase() : n.toLowerCase();
        e += " " + s + " ";
      } else
        e += " . ";
      r + 1 & 136 && (e += `|
`, r += 8);
    }
    return e += `   +------------------------+
`, e += "     a  b  c  d  e  f  g  h", e;
  }
  perft(e) {
    const r = this._moves({ legal: !1 });
    let n = 0;
    const i = this._turn;
    for (let s = 0, o = r.length; s < o; s++)
      this._makeMove(r[s]), this._isKingAttacked(i) || (e - 1 > 0 ? n += this.perft(e - 1) : n++), this._undoMove();
    return n;
  }
  setTurn(e) {
    return this._turn == e ? !1 : (this.move("--"), !0);
  }
  turn() {
    return this._turn;
  }
  board() {
    const e = [];
    let r = [];
    for (let n = S.a8; n <= S.h1; n++)
      this._board[n] == null ? r.push(null) : r.push({
        square: K(n),
        type: this._board[n].type,
        color: this._board[n].color
      }), n + 1 & 136 && (e.push(r), r = [], n += 8);
    return e;
  }
  squareColor(e) {
    if (e in S) {
      const r = S[e];
      return (Ae(r) + Ve(r)) % 2 === 0 ? "light" : "dark";
    }
    return null;
  }
  history({ verbose: e = !1 } = {}) {
    const r = [], n = [];
    for (; this._history.length > 0; )
      r.push(this._undoMove());
    for (; ; ) {
      const i = r.pop();
      if (!i)
        break;
      e ? n.push(new rt(this, i)) : n.push(this._moveToSan(i, this._moves())), this._makeMove(i);
    }
    return n;
  }
  /*
   * Keeps track of position occurrence counts for the purpose of repetition
   * checking. Old positions are removed from the map if their counts are reduced to 0.
   */
  _getPositionCount(e) {
    return this._positionCount.get(e) ?? 0;
  }
  _incPositionCount() {
    this._positionCount.set(this._hash, (this._positionCount.get(this._hash) ?? 0) + 1);
  }
  _decPositionCount(e) {
    const r = this._positionCount.get(e) ?? 0;
    r === 1 ? this._positionCount.delete(e) : this._positionCount.set(e, r - 1);
  }
  _pruneComments() {
    const e = [], r = {}, n = (i) => {
      i in this._comments && (r[i] = this._comments[i]);
    };
    for (; this._history.length > 0; )
      e.push(this._undoMove());
    for (n(this.fen()); ; ) {
      const i = e.pop();
      if (!i)
        break;
      this._makeMove(i), n(this.fen());
    }
    this._comments = r;
  }
  getComment() {
    return this._comments[this.fen()];
  }
  setComment(e) {
    this._comments[this.fen()] = e.replace("{", "[").replace("}", "]");
  }
  /**
   * @deprecated Renamed to `removeComment` for consistency
   */
  deleteComment() {
    return this.removeComment();
  }
  removeComment() {
    const e = this._comments[this.fen()];
    return delete this._comments[this.fen()], e;
  }
  getComments() {
    return this._pruneComments(), Object.keys(this._comments).map((e) => ({ fen: e, comment: this._comments[e] }));
  }
  /**
   * @deprecated Renamed to `removeComments` for consistency
   */
  deleteComments() {
    return this.removeComments();
  }
  removeComments() {
    return this._pruneComments(), Object.keys(this._comments).map((e) => {
      const r = this._comments[e];
      return delete this._comments[e], { fen: e, comment: r };
    });
  }
  setCastlingRights(e, r) {
    for (const i of [L, pe])
      r[i] !== void 0 && (r[i] ? this._castling[e] |= nt[i] : this._castling[e] &= ~nt[i]);
    this._updateCastlingRights();
    const n = this.getCastlingRights(e);
    return (r[L] === void 0 || r[L] === n[L]) && (r[pe] === void 0 || r[pe] === n[pe]);
  }
  getCastlingRights(e) {
    return {
      [L]: (this._castling[e] & nt[L]) !== 0,
      [pe]: (this._castling[e] & nt[pe]) !== 0
    };
  }
  moveNumber() {
    return this._moveNumber;
  }
}
const gr = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ue extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const bi = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(t) {
  throw new ue(t);
}
function G(t) {
  let e = 0;
  for (const r of t) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && c("Invalid_request"), e += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return e;
}
function x(t) {
  let e = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(o) {
    const a = G(o);
    return r += a, (a > 32768 || r > 65536) && c("Resource_limit"), o;
  }
  function s(o, a) {
    if ((++e > 4096 || a > 16 || (r += 16) > 65536) && c("Resource_limit"), o === null) return null;
    if (typeof o == "boolean") return o;
    if (typeof o == "string") return i(o);
    if (typeof o == "number")
      return Number.isFinite(o) || c("Invalid_request"), o;
    (typeof o != "object" || n.has(o)) && c("Invalid_request");
    const d = Array.isArray(o), g = Object.getPrototypeOf(o);
    (d ? g !== Array.prototype : g !== Object.prototype && g !== null) && c("Invalid_request"), n.add(o);
    try {
      const _ = Object.getOwnPropertyDescriptors(o);
      if (Reflect.ownKeys(_).some((p) => typeof p != "string") && c("Invalid_request"), d)
        return o.length > 4096 && c("Resource_limit"), Object.keys(_).length !== o.length + 1 && c("Invalid_request"), Array.from({ length: o.length }, (p, b) => {
          const T = _[String(b)];
          return (!T || !("value" in T)) && c("Invalid_request"), s(T.value, a + 1);
        });
      const I = /* @__PURE__ */ Object.create(null);
      for (const p of Object.keys(_)) {
        const b = _[p];
        "value" in b || c("Invalid_request"), b.value !== void 0 && (I[i(p)] = s(b.value, a + 1));
      }
      return I;
    } finally {
      n.delete(o);
    }
  }
  return s(t, 0);
}
function P(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && c("Invalid_request"), t;
  if (typeof t == "string")
    return x(t), t.length || c("Invalid_request"), t;
  const e = x(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && c("Invalid_request"), { uuid: e.uuid };
}
function pr(t) {
  if (t === void 0) return !1;
  const e = x(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((r) => r !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && c("Invalid_request"), e.includeChildren === !0;
}
function ki(t) {
  typeof t != "string" && c("Invalid_request"), x(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || c("Invalid_request"), e;
}
function X(t) {
  return new Proxy(Object.freeze(t), {
    get(e, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(e, r) && c("Unsupported"), Reflect.get(e, r, n);
    }
  });
}
function Pr(t) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), t));
}
function Et(t) {
  const e = x(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [r, n] of Object.entries(e))
    ["properties", "schema"].includes(r) && c("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && c("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && c("Invalid_request"), e;
}
function Fe(t, e = !1) {
  const r = x(t);
  (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && c("Resource_limit");
  for (const [i, s] of n)
    Ue(i), s === null ? e || c("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && c("Unsupported");
  return Object.fromEntries(n);
}
function wi(t) {
  const e = x(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [r, n] of Object.entries(e))
    (r === "uuid" || r === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && c("Invalid_request"), r === "keepUUID" && n && c("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function Ai(t) {
  const e = x(t);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && c("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
    for (const a of Object.keys(s))
      (a === "uuid" || a === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(a) || c("Invalid_request");
    typeof s.content != "string" && c("Invalid_request");
    const o = Fe(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(o).length, n > 32 && c("Resource_limit"), "children" in s && !Array.isArray(s.children) && c("Invalid_request"), {
      content: de(s.content),
      properties: o,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(i);
}
function yr(t) {
  const e = x(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((r) => r !== "properties")) && c("Invalid_request"), Fe("properties" in e ? e.properties : {});
}
function Ue(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && c("Invalid_request"), G(t) > 64 && c("Resource_limit"), t;
}
function de(t) {
  return typeof t != "string" && c("Invalid_request"), x(t);
}
function Ii(t, e, r = !1) {
  if (t === void 0) return;
  const n = x(t);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  for (const [i, s] of Object.entries(n))
    e.includes(i) || c("Invalid_request"), r && typeof s != "boolean" && c("Invalid_request"), (!r || s !== !1) && c("Unsupported");
}
function Si(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || c("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > gr.length || e.some((r) => !gr.includes(r)) || new Set(e).size !== e.length) && c("Invalid_request"), X({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let qe = null, Oe = null, Tt = !1, xe = !1;
const Te = /* @__PURE__ */ new Set(), $t = [], ze = [];
let Ot = 0;
function Rt(t) {
  return Te.add(t), Promise.prototype.then.call(
    t,
    () => Te.delete(t),
    () => Te.delete(t)
  ), t;
}
class Ei extends Promise {
  then(e, r) {
    return Rt(super.then(e, r));
  }
}
function m(t) {
  if (!qe) return Promise.reject(new ue("Invalid_request"));
  const e = t(qe).catch((r) => {
    throw typeof r == "string" && bi.has(r) ? new ue(r) : r;
  });
  return Rt(e);
}
function Ci(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new ue("Unsupported")) : Tt ? t === void 0 ? Promise.resolve() : Promise.reject(new ue("Unsupported")) : new Ei(
    (e, r) => $t.push({ callback: t, resolve: e, reject: r })
  );
}
const Pi = 32, qi = 8192, xi = 2048;
let Ce = 0;
function Ti(t) {
  if (t instanceof Error) {
    const e = Object.getOwnPropertyDescriptor(t, "message");
    return !e || !("value" in e) || typeof e.value != "string" ? "Error" : e.value;
  }
  if (typeof t == "string") return t;
  try {
    return JSON.stringify(x(t));
  } catch (e) {
    if (e instanceof ue) return `<${e.code}>`;
    throw e;
  }
}
function $i(t, e) {
  let r = 0, n = "";
  for (const i of t) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const o = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + o > e) break;
    n += i, r += o;
  }
  return n;
}
function ke(t, e) {
  if (ze.length >= Pi) {
    Ce++;
    return;
  }
  const r = $i(
    e.map(Ti).join(" "),
    xi
  ), n = G(r);
  if (Ot + n > qi) {
    Ce++;
    return;
  }
  Ot += n, ze.push({ level: t, text: r });
}
function _r(t, ...e) {
  (typeof t != "string" || !t.length) && c("Invalid_request");
  const r = x({ query: t, inputs: e });
  return m(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Oi(t) {
  const e = x(t);
  (!e || typeof e.text != "string" || !e.text.length) && c("Invalid_request");
  for (const r of Object.keys(e)) r !== "text" && c("Unsupported");
  return m((r) => r.querySimple(e));
}
const Bt = /* @__PURE__ */ new Map(), ht = /* @__PURE__ */ new Map(), ct = /* @__PURE__ */ new Map();
function Mi(t) {
  let e = "";
  for (const r of t) e += `${r.length}:${r}`;
  return e;
}
function Ni(t) {
  return m(
    (e) => e.allocateCallback(
      (r, n) => Qe(r, async () => (await t(n ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && c("Invalid_request"), e.slot));
}
function ji(t, e, r) {
  const n = Mi(t);
  r.set(n, e);
  let i = ht.get(n);
  return i || (i = Ni((s) => {
    const o = Bt.get(n);
    if (o) return o(s);
  }), ht.set(n, i)), i;
}
function qr(t) {
  Bt.delete(t);
  const e = ht.get(t);
  return e ? (ht.delete(t), e) : null;
}
function xr(t) {
  t.length !== 0 && Promise.all(t).then((e) => m((r) => r.releaseCallbacks(e))).catch(
    (e) => ke("warn", [
      "released callback slots not returned to the host",
      e instanceof Error ? e : String(e)
    ])
  );
}
function Ri(t, e) {
  const r = ct.get(t), n = [];
  for (const i of e.keys())
    if (!r || !r.has(i)) {
      const s = qr(i);
      s && n.push(s);
    }
  xr(n);
}
function Bi(t, e) {
  const r = [];
  for (const n of [...ct.get(t) ?? []])
    if (!e.has(n)) {
      const i = qr(n);
      i && r.push(i);
    }
  for (const [n, i] of e) Bt.set(n, i);
  e.size === 0 ? ct.delete(t) : ct.set(t, new Set(e.keys())), xr(r);
}
async function ut(t, e, r, n) {
  if (e > 64 && c("Resource_limit"), t !== null && typeof t == "object" && He.has(t))
    return await ut(t.value, e, r, n);
  if (typeof t == "function")
    return { slot: await ji(r, t, n) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return G(t) > 65536 && c("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || c("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && c("Resource_limit");
    const i = [];
    for (let s = 0; s < t.length; s++)
      i.push(await ut(t[s], e + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof t == "object") {
    const i = Object.getPrototypeOf(t);
    i !== Object.prototype && i !== null && c("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t)) {
      G(o) > 128 && c("Resource_limit");
      const a = t[o];
      a !== void 0 && (s[o] = await ut(a, e + 1, [...r, o], n));
    }
    return s;
  }
  c("Invalid_request");
}
const Dt = /* @__PURE__ */ new Map();
let Mt = !1, Nt = !1, jt = !1;
function Tr() {
  if (Dt.size !== 0) {
    if (!qe) {
      jt = !0;
      return;
    }
    Nt = !0, !Mt && (Mt = !0, Rt(Promise.resolve().then(Di)));
  }
}
async function Lt(t, e) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ut(await e(), 0, [t], r);
    await m((i) => i.setUiTree(t, n)), Bi(t, r);
  } catch (n) {
    throw Ri(t, r), n;
  }
}
async function Di() {
  for (; Nt; ) {
    Nt = !1;
    for (const [t, e] of Dt)
      try {
        await Lt(t, e);
      } catch (r) {
        ke("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Mt = !1;
}
const He = /* @__PURE__ */ new WeakSet();
function Li(t) {
  let e = t;
  const r = {
    get value() {
      return e;
    },
    set value(n) {
      Object.is(n, e) || (e = n, Tr());
    }
  };
  return He.add(r), r;
}
function Ct(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request"), G(t) > 64 && c("Resource_limit"), t;
}
function j(t, e) {
  for (const r of Object.keys(t))
    e.includes(r) || c("Invalid_request");
}
function $(t, e) {
  return Object.freeze({ type: t, ...e });
}
const q = X({
  text(t) {
    return typeof t == "string" ? $("text", { content: t }) : (j(t, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), $("text", t));
  },
  button(t) {
    return j(t, ["label", "onPress", "variant", "icon", "children"]), typeof t.onPress != "function" && c("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && c("Invalid_request"), $("button", t);
  },
  input(t) {
    return j(t, ["value", "placeholder", "onChange", "onSubmit"]), typeof t.onChange != "function" && c("Invalid_request"), $("text-input", t);
  },
  checkbox(t) {
    return j(t, ["checked", "label", "onToggle"]), typeof t.onToggle != "function" && c("Invalid_request"), $("checkbox", t);
  },
  link(t) {
    return j(t, ["label", "url"]), $("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? $("column", { children: t }) : (j(t, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), $("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? $("row", { children: t }) : (j(t, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), t && typeof t == "object" && "flexWrap" in t && typeof t.flexWrap != "boolean" && !He.has(t.flexWrap) && c("Invalid_request"), $("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return $("grid", { columns: 1, children: t });
    j(t, ["columns", "gap", "padding", "children"]);
    const r = t.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && He.has(r)) && c("Invalid_request"), $("grid", { ...t, children: e ?? t.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(t) {
    return j(t, ["diameter", "fill", "stroke", "strokeWidth"]), $("circle", t);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(t) {
    return j(t, ["value", "label", "onChange"]), typeof t.onChange != "function" && c("Invalid_request"), $("slider", t);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(t, e) {
    return Array.isArray(t) ? $("overlay", { children: t }) : (j(t, ["alignment", "children"]), $("overlay", { ...t, children: e ?? t.children }));
  },
  align(t) {
    return j(t, ["alignment", "child"]), $("align", t);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(t) {
    return j(t, ["child", "opacity", "onHover"]), typeof t.onHover != "function" && c("Invalid_request"), $("hoverable", t);
  },
  scroll(t, e) {
    return e !== void 0 && e !== "vertical" && e !== "horizontal" && !(e !== null && typeof e == "object" && He.has(e)) && c("Invalid_request"), $("scroll", e === void 0 ? { child: t } : { child: t, orientation: e });
  },
  divider() {
    return $("divider", {});
  },
  spacer(t) {
    return $("spacer", t === void 0 ? {} : { size: t });
  },
  progress(t) {
    return $("progress", { value: t });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(t, e) {
    return Array.isArray(t) ? $("canvas", { children: t }) : (j(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onWheel !== void 0 && typeof t.onWheel != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof t.cursor == "string" && t.cursor !== "pencil") && c("Invalid_request"), $("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return j(t, ["key", "x", "y", "measure", "child"]), t.measure !== void 0 && typeof t.measure != "boolean" && c("Invalid_request"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return j(
      t,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...t });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(t) {
    return j(t, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), $("image", t);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(t) {
    return j(t, ["kind", "url", "width", "height"]), t.kind !== "audio" && t.kind !== "video" && c("Invalid_request"), $("media", t);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(t) {
    return j(t, ["tex", "display", "color", "fontSize"]), $("math", t);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(t) {
    return Array.isArray(t) ? $("rich-text", { runs: t }) : (j(t, ["runs"]), $("rich-text", t));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(t) {
    return j(t, ["key", "group", "child"]), $("drop-target", t);
  },
  dragSource(t) {
    j(
      t,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const e of [t.onDragStart, t.onDragOver, t.onDrop, t.onDragCancel])
      e !== void 0 && typeof e != "function" && c("Invalid_request");
    return $("drag-source", t);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return j(t, ["uuid", "editable"]), $("block", t);
  }
});
function it(t, e, r) {
  if (!xe) return Promise.reject(new ue("Unsupported"));
  typeof r != "function" && c("Invalid_request");
  const n = x(e);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && c("Invalid_request"), t === "shortcut" && typeof n.binding != "string" && c("Invalid_request");
  const i = {
    kind: t,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), m(
    (s) => s.registerChrome(
      x(i),
      (o, a) => Qe(o, async () => (await r(a), []))
    )
  );
}
function mr(t) {
  const e = x(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const r = e.kind, n = Object.keys(e);
  if (r === "page") {
    const i = e.title, s = e.uuid;
    if (typeof i == "string" && i.length > 0 && n.length === 2)
      return { kind: r, title: i };
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    c("Invalid_request");
  }
  if (r === "block") {
    const i = e.uuid;
    if (typeof i == "string" && n.length === 2) return { kind: r, uuid: i };
    c("Invalid_request");
  }
  if (r === "journal") {
    const i = e.date;
    if (typeof i == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: r, date: i };
    c("Invalid_request");
  }
  c("Invalid_request");
}
const Ke = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, vr = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function ye(t, e) {
  return typeof e != "function" && c("Invalid_request"), Ke[t].push(e), vr[t] ? Promise.resolve() : m(
    (r) => r.subscribeEvent(
      t,
      (n, i) => Qe(n, async () => {
        const s = x(i);
        for (const o of Ke[t]) await o(s);
        return [];
      })
    )
  ).then(
    () => {
      vr[t] = !0;
    },
    (r) => {
      const n = Ke[t].indexOf(e);
      throw n >= 0 && Ke[t].splice(n, 1), r;
    }
  );
}
const Ui = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Ki = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function br(t) {
  const e = x(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const r = e;
  for (const a of Object.keys(r))
    ["url", "method", "headers", "body"].includes(a) || c("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && c("Invalid_request"), G(r.url) > 2048 && c("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Ui.includes(i) || c("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && c("Invalid_request");
    const a = Object.entries(r.headers);
    a.length > 32 && c("Resource_limit");
    const d = /* @__PURE__ */ new Set();
    for (const [g, _] of a) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(g) || G(g) > 64 || typeof _ != "string" || /[\u0000-\u001f\u007f]/.test(_)) && c("Invalid_request"), G(_) > 2048 && c("Resource_limit");
      const I = g.toLowerCase();
      (Ki.has(I) || d.has(I)) && c("Invalid_request"), d.add(I), s[g] = _;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && c("Invalid_request"), G(r.body) > 24 * 1024 && c("Resource_limit"));
  const o = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (o.body = r.body), x(o);
}
function Fi(t) {
  const e = x(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const r = e;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && c("Invalid_request"), X({
    status: r.status,
    headers: Pr(r.headers),
    body: r.body
  });
}
const We = /* @__PURE__ */ new Map();
let Be = null;
function zi(t) {
  if (t === void 0) return {};
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const e = t, r = {};
  for (const n of Object.keys(e)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || c("Invalid_request");
    const i = e[n];
    typeof i != "function" && c("Invalid_request"), n === "onResponse" ? r.onResponse = i : n === "onChunk" ? r.onChunk = i : n === "onDone" ? r.onDone = i : r.onError = i;
  }
  return r;
}
async function Hi(t) {
  const e = t.streamId;
  if (typeof e != "number" || !Number.isInteger(e)) return;
  const r = We.get(e);
  if (!r) return;
  const n = t.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof t.status == "number" ? t.status : 0,
    headers: Pr(
      t.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof t.chunk == "string" ? t.chunk : "") : n === "done" ? (We.delete(e), r.onDone && await r.onDone({ truncated: t.truncated === !0 })) : n === "error" && (We.delete(e), r.onError && await r.onError({
    error: typeof t.error == "string" ? t.error : "network request failed"
  }));
}
function Wi() {
  if (!Be) {
    const t = ye(
      "network",
      (e) => Hi(e)
    );
    Be = t, t.catch(() => {
      Be === t && (Be = null);
    });
  }
  return Be;
}
function Vi(t, e) {
  const r = x(e), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && c("Invalid_request"), (G(r.key) > 64 || G(r.title) > 128) && c("Resource_limit");
  const i = { key: r.key, title: r.title, kind: t };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function Pt(t, e, r) {
  r !== void 0 && typeof r != "function" && c("Invalid_request");
  const n = Vi(t, e), i = n.key;
  await m((s) => s.registerSurface(n)), r !== void 0 && (await Lt(i, r), Dt.set(i, r));
}
function D(t, ...e) {
  const r = x([t, ...e]);
  return m((n) => n.graphSchema(r));
}
const st = /* @__PURE__ */ new Set();
function kr(t) {
  typeof t != "function" && c("Invalid_request"), (!Oe?.grantedCapabilities.includes("graph_read") || !Oe.grantedCapabilities.includes("db_query")) && c("Permission_denied"), Ke.db.length || ye("db", async (r) => {
    for (const n of [...st])
      st.has(n) && await n(r);
  });
  const e = (r) => t(r);
  return st.add(e), () => {
    st.delete(e);
  };
}
const H = X({
  ready: Ci,
  get baseInfo() {
    return Oe || c("Invalid_request"), Oe;
  },
  Editor: X({
    getAllTags: () => D("getAllTags"),
    getAllProperties: () => D("getAllProperties"),
    getTagsByName: (t) => D("getTagsByName", t),
    getTag: (t) => D("getTag", P(t)),
    getTagObjects: (t) => D("getTagObjects", P(t)),
    getProperty: (t) => D("getProperty", t),
    async createTag(t, e = {}) {
      const { tagProperties: r, ...n } = e;
      if (r === void 0)
        return D("createTag", t, n);
      const i = x(r);
      Array.isArray(i) || c("Invalid_request"), i.length > 32 && c("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Ue(s.name);
      return D("createTagWithProperties", t, n, i);
    },
    upsertProperty(t, e = {}, r = {}) {
      return D("upsertProperty", t, e, r);
    },
    removeProperty: (t) => D("removeProperty", t),
    addBlockTag(t, e) {
      return D("addBlockTag", P(t), P(e));
    },
    removeBlockTag(t, e) {
      return D("removeBlockTag", P(t), P(e));
    },
    addTagProperty(t, e) {
      return D("addTagProperty", P(t), P(e));
    },
    removeTagProperty(t, e) {
      return D("removeTagProperty", P(t), P(e));
    },
    addTagExtends(t, e) {
      return D("addTagExtends", P(t), P(e));
    },
    removeTagExtends(t, e) {
      return D("removeTagExtends", P(t), P(e));
    },
    setPropertyNodeTags(t, e) {
      return D("setPropertyNodeTags", P(t), e);
    },
    addPropertyValueChoices(t, e) {
      return D("addPropertyValueChoices", P(t), e.map(P));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(t) {
      return ye("macro-render", t);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && c("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await m((r) => r.setBulletThreading(e));
    },
    insertBatchBlock(t, e, r = {}) {
      const n = P(t), i = Ai(e), s = wi(r);
      return m((o) => o.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(t, e, r = {}) {
      const n = P(t), i = de(e), s = yr(r);
      return m(
        (o) => o.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(t, e, r = {}) {
      const n = P(t), i = de(e), s = yr(r);
      return m(
        (o) => o.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(t, e) {
      const r = P(t), n = Fe(e, !0);
      return m((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const r = P(t), n = Fe(e);
      return m((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(t, e, r = {}) {
      const n = P(t), i = de(e), s = x(r);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      const { properties: o = {}, ...a } = s, d = Fe(o), g = Et(a);
      return m(
        (_) => _.createBlockWithProperties(n, i, g, d)
      );
    },
    getCurrentPageBlocksTree() {
      return m((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return m((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const r = P(t), n = ki(e);
      return m((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(t) {
      const e = P(t);
      return m((r) => r.getPageProperties(e));
    },
    getTodayPage() {
      return m((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && c("Unsupported"), m((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = P(t);
      return m((r) => r.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = P(t);
      return m((r) => r.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = P(t);
      return m((r) => r.removeBlock(e));
    },
    moveBlock(t, e, r = {}) {
      const n = P(t), i = P(e), s = x(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([o, a]) => !["before", "children"].includes(o) || typeof a != "boolean"
      ) || s.before && s.children) && c("Invalid_request"), m((o) => o.moveBlock(n, i, s));
    },
    createPage(t, e, r = {}) {
      const n = de(t), i = x(r);
      if (n.trim() || c("Invalid_request"), e !== void 0) {
        const s = x(e);
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Object.keys(s).length && c("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
      for (const [s, o] of Object.entries(i))
        s === "customUUID" ? (typeof o != "string" && c("Invalid_request"), Et({ customUUID: o })) : s === "redirect" ? o !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(s) ? c("Unsupported") : c("Invalid_request");
      return m((s) => s.createPage(n, i));
    },
    renamePage(t, e) {
      const r = P(t), n = de(e);
      return n.trim() || c("Invalid_request"), m((i) => i.renamePage(r, n));
    },
    deletePage(t) {
      const e = P(t);
      return m((r) => r.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = P(t);
      return m((r) => r.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = P(t);
      return m((r) => r.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await m((t) => t.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await m((t) => t.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => m((t) => t.getCurrentBlock()),
    getCurrentPage: () => m((t) => t.getCurrentPage()),
    getBlock(t, e) {
      const r = pr(e), n = P(t);
      return m(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(t, e) {
      pr(e) && c("Unsupported");
      const r = P(t);
      return m((n) => n.getPage(r));
    },
    getBlockProperties(t) {
      const e = P(t);
      return m((r) => r.getBlockProperties(e));
    },
    insertBlock(t, e, r) {
      const n = P(t), i = de(e), s = Et(r);
      return m((o) => o.insertBlock(n, i, s));
    },
    updateBlock(t, e, r = {}) {
      const n = P(t), i = de(e), s = x(r);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const a of Object.keys(s))
        a === "schema" && c("Unsupported"), a !== "properties" && c("Invalid_request");
      const o = "properties" in s ? s.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && c("Invalid_request"), Object.keys(o).length > 32 && c("Resource_limit");
      for (const [a, d] of Object.entries(o))
        Ue(a), d !== null && !["string", "number", "boolean"].includes(typeof d) && c("Unsupported");
      return m(
        (a) => a.updateBlock(
          n,
          i,
          o
        )
      );
    },
    upsertBlockProperty(t, e, r, n) {
      const i = P(t), s = Ue(e), o = x(r);
      if (o === null && c("Invalid_request"), Array.isArray(o) || n?.reset || n?.entityId) {
        const a = x(n ?? {});
        for (const [d, g] of Object.entries(a))
          (!["reset", "entityId"].includes(d) || typeof g != "boolean") && c("Invalid_request");
        return D(
          "assignProperty",
          i,
          s,
          Array.isArray(o) ? o : [o],
          a.reset ?? !1,
          a.entityId ?? !1
        );
      }
      return typeof o != "string" && typeof o != "number" && typeof o != "boolean" && c("Unsupported"), Ii(n, ["reset", "entityId"], !0), m((a) => a.upsertBlockProperty(i, s, o));
    },
    removeBlockProperty(t, e) {
      const r = P(t), n = Ue(e);
      return m((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(t) {
      const e = P(t);
      return m((r) => r.getPageLinkedReferences(e));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(t, e) {
      return it("block-context-menu", t, e);
    }
  }),
  DB: X({
    onChanged: kr,
    onBlockChanged(t, e) {
      return (typeof t != "string" || !t || typeof e != "function") && c("Invalid_request"), kr(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((o) => o.uuid === t);
        if (s) return e(s, n, i);
      });
    },
    q: _r,
    datascriptQuery: _r,
    querySimple: Oi
  }),
  state: Li,
  ui: q,
  useSettingsSchema(t) {
    if (!xe) return Promise.reject(new ue("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && c("Invalid_request");
    const e = t.map((r) => {
      const n = x(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && c("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && c("Invalid_request"), n;
    });
    return m((r) => r.useSettingsSchema(e));
  },
  Settings: X({
    async all() {
      const t = await m((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    },
    async get(t) {
      const e = await m((n) => n.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
      const r = e;
      return Object.prototype.hasOwnProperty.call(r, t) ? r[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request");
      const r = x(e);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && c("Unsupported"), m((n) => n.updateSetting(t, r));
    }
  }),
  Network: X({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(t) {
      const e = br(t);
      return Fi(await m((r) => r.networkFetch(e)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(t, e = {}) {
      const r = br(t), n = zi(e);
      await Wi();
      const i = x(await m((o) => o.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && c("Invalid_request");
      const s = i.streamId;
      return We.set(s, n), X({
        streamId: s,
        async cancel() {
          We.delete(s), await m((o) => o.networkCancelStream(s));
        }
      });
    }
  }),
  UI: X({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(t) {
      typeof t != "string" && c("Invalid_request"), await m((e) => e.writeClipboardText(t));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(t, e, r) {
      const n = e === void 0 ? "success" : e;
      (typeof t != "string" || !["success", "warning", "error"].includes(n)) && c("Invalid_request");
      const i = await m((o) => o.showToast(t, n)), s = x(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(t, e) {
      return Pt("panel", t, e);
    },
    async setTree(t, e) {
      const r = Ct(t);
      await Lt(r, () => e);
    },
    async panel(t, e) {
      return typeof e != "function" && c("Invalid_request"), Pt("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return typeof e != "function" && c("Invalid_request"), Pt("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && c("Invalid_request"), await m((r) => r.setSurfaceVisible(t, e));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(t, e) {
      if (typeof t != "string" && c("Invalid_request"), e !== null) {
        (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof e[r] != "number" || !Number.isFinite(e[r])) && c("Invalid_request");
        (e.width < 0 || e.height < 0) && c("Invalid_request");
      }
      await m((r) => r.setSurfaceAnchor(t, e));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(t, e) {
      const r = Ct(t);
      (typeof e != "string" || e.length === 0 || e.length > 120 || e.indexOf("/") !== -1 || e.indexOf("\\") !== -1) && c("Invalid_request"), await m((n) => n.exportSurfacePng(r, e));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(t, e) {
      const r = Ct(t);
      (typeof e != "string" || e.length === 0 || e.length > 120 || e.indexOf("/") !== -1 || e.indexOf("\\") !== -1) && c("Invalid_request"), await m((n) => n.exportSurfaceSvg(r, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return ye("key", t);
    }
  }),
  App: X({
    navigate(t) {
      return m((e) => e.navigate(mr(t)));
    },
    openInSidebar(t) {
      return m((e) => e.openInSidebar(mr(t)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return m((t) => t.navigateBack());
    },
    navigateForward() {
      return m((t) => t.navigateForward());
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; `text` substitutes a short text glyph for the
       vector icon (mutually exclusive with `icon`), and `flip` mirrors
       the icon horizontally for contributions whose original asset was
       CSS-flipped. Shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return it("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return it("shortcut", t, e);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(t, e) {
      return it("command-palette", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return ye("settings", t);
    },
    onThemeModeChanged(t) {
      return ye("theme", t);
    },
    onGraphChanged(t) {
      return ye("graph", t);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(t) {
      return ye("link-hover", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const t = x(await m((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    }
  }),
  Commands: X({
    registerEditorCommand(t, e) {
      if (!xe) return Promise.reject(new ue("Unsupported"));
      typeof e != "function" && c("Invalid_request");
      const r = x(t);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && c("Invalid_request"), (G(r.key) > 64 || G(r.label) > 128) && c("Resource_limit");
      const n = { key: r.key, label: r.label };
      return m(
        (i) => i.registerEditorCommand(
          n,
          (s) => Qe(s, async () => {
            const o = await e();
            return x(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: H });
Object.defineProperty(globalThis, "console", {
  value: X({
    log: (...t) => ke("info", t),
    info: (...t) => ke("info", t),
    warn: (...t) => ke("warn", t),
    error: (...t) => ke("error", t),
    debug: (...t) => ke("debug", t)
  })
});
async function $r() {
  for (; ; ) {
    for (; Te.size; ) await Promise.allSettled([...Te]);
    let t = !1;
    for (let e = 0; e < 8; e++)
      if (await Promise.resolve(), Te.size) {
        t = !0;
        break;
      }
    if (!t) return;
  }
}
async function Qe(t, e) {
  qe && c("Invalid_request"), qe = t;
  try {
    const r = await e();
    return jt && (jt = !1, Tr()), await $r(), r;
  } finally {
    try {
      for (; ze.length; ) {
        const r = ze.shift();
        await m((n) => n.log(r.level, r.text));
      }
      if (Ce) {
        const r = Ce;
        Ce = 0, await m(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ze.length = 0, Ot = 0, Ce = 0, qe = null;
    }
  }
}
async function xs(t) {
  if (xe && c("Invalid_request"), Tt) return [];
  xe = !0;
  try {
    return await Qe(t, async () => {
      Oe = Si(await m((r) => r.getPluginInfo())), Tt = !0;
      const e = [];
      for (const r of $t.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Oe);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(e), await $r(), [];
    });
  } catch (e) {
    for (const r of $t.splice(0))
      r.reject(e);
    throw e;
  } finally {
    xe = !1;
  }
}
const Ge = "abcdefgh", Q = 56, se = 30, Or = Q * 8, Pe = Or + se * 2, Qi = "#f0d9b5", Gi = "#b58863", Yi = "#d8b657", Zi = "#f0a44b", Xi = "#c85656", Ji = "#6b4226", wr = "#7dd3fc", es = "#151a21f2", ts = "#2a323d", ft = "#e5edf7", Ee = "#91a0b5", rs = "#f8fafc", ns = "#101827", C = new vi(), oe = H.state(0), ae = H.state(null), le = H.state(null), we = H.state("white"), ne = H.state("ai"), ge = H.state("hard"), Y = H.state("White to move. Select a piece to see its legal moves."), Mr = H.state(0), ee = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272 }, is = {
  wp: "♙",
  wn: "♘",
  wb: "♗",
  wr: "♖",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  bn: "♞",
  bb: "♝",
  br: "♜",
  bq: "♛",
  bk: "♚"
}, ce = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
function Nr() {
  return typeof C.isCheckmate == "function" ? C.isCheckmate() : Nr();
}
function jr() {
  return typeof C.isStalemate == "function" ? C.isStalemate() : jr();
}
function Rr() {
  return typeof C.isDraw == "function" ? C.isDraw() : Rr();
}
function Me() {
  return typeof C.isCheck == "function" ? C.isCheck() : Me();
}
function Ne() {
  return typeof C.isGameOver == "function" ? C.isGameOver() : Ne();
}
function Ie(t) {
  return t === "w" ? "White" : "Black";
}
function ss(t, e) {
  return t >= 0 && t < 8 && e >= 0 && e < 8;
}
function Ar(t, e) {
  return `${Ge[t]}${e + 1}`;
}
function os(t) {
  const e = Ge.indexOf(t[0]), r = Number(t[1]) - 1;
  return we.value === "white" ? { file: e, row: 7 - r } : { file: 7 - e, row: r };
}
function Br(t, e) {
  return ss(t, e) ? we.value === "white" ? Ar(t, 7 - e) : Ar(7 - t, e) : null;
}
function as(t) {
  const e = os(t);
  return { x: se + e.file * Q + Q / 2, y: se + e.row * Q + Q / 2 };
}
function Ir(t) {
  return `${Ge[t & 15]}${8 - (t >> 4)}`;
}
function Dr() {
  return typeof C._moves == "function" ? C._moves({ legal: !0 }) : [];
}
function ls(t) {
  C._makeMove(t);
}
function cs() {
  C._undoMove();
}
function Ye(t) {
  return t ? C.moves({ verbose: !0, square: t }) : C.moves({ verbose: !0 });
}
function us(t) {
  for (const e of C.board())
    for (const r of e)
      if (r?.type === "k" && r.color === t) return r.square;
  return null;
}
function gt() {
  if (Nr()) {
    const r = C.turn() === "w" ? "Black" : "White";
    Y.value = `Checkmate. ${r} wins. Start a new game or undo to review.`;
    return;
  }
  if (jr()) {
    Y.value = "Stalemate. The game is drawn.";
    return;
  }
  if (Rr()) {
    Y.value = "Draw by insufficient material, repetition, or the fifty-move rule.";
    return;
  }
  const t = Me() ? " — check." : ".", e = ne.value === "ai" && C.turn() === "w" ? "Your move as White" : `${Ie(C.turn())} to move`;
  Y.value = `${e}${t}`;
}
const fs = [
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  50,
  50,
  50,
  50,
  50,
  50,
  50,
  50,
  10,
  10,
  20,
  30,
  30,
  20,
  10,
  10,
  5,
  5,
  10,
  25,
  25,
  10,
  5,
  5,
  0,
  0,
  0,
  20,
  20,
  0,
  0,
  0,
  5,
  -5,
  -10,
  0,
  0,
  -10,
  -5,
  5,
  5,
  10,
  10,
  -20,
  -20,
  10,
  10,
  5,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0
], hs = [
  -50,
  -40,
  -30,
  -30,
  -30,
  -30,
  -40,
  -50,
  -40,
  -20,
  0,
  0,
  0,
  0,
  -20,
  -40,
  -30,
  0,
  10,
  15,
  15,
  10,
  0,
  -30,
  -30,
  5,
  15,
  20,
  20,
  15,
  5,
  -30,
  -30,
  0,
  15,
  20,
  20,
  15,
  0,
  -30,
  -30,
  5,
  10,
  15,
  15,
  10,
  5,
  -30,
  -40,
  -20,
  0,
  5,
  5,
  0,
  -20,
  -40,
  -50,
  -40,
  -30,
  -30,
  -30,
  -30,
  -40,
  -50
], ds = [
  -20,
  -10,
  -10,
  -10,
  -10,
  -10,
  -10,
  -20,
  -10,
  0,
  0,
  0,
  0,
  0,
  0,
  -10,
  -10,
  0,
  5,
  10,
  10,
  5,
  0,
  -10,
  -10,
  5,
  5,
  10,
  10,
  5,
  5,
  -10,
  -10,
  0,
  10,
  10,
  10,
  10,
  0,
  -10,
  -10,
  10,
  10,
  10,
  10,
  10,
  10,
  -10,
  -10,
  5,
  0,
  0,
  0,
  0,
  5,
  -10,
  -20,
  -10,
  -10,
  -10,
  -10,
  -10,
  -10,
  -20
], gs = [
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  5,
  10,
  10,
  10,
  10,
  10,
  10,
  5,
  -5,
  0,
  0,
  0,
  0,
  0,
  0,
  -5,
  -5,
  0,
  0,
  0,
  0,
  0,
  0,
  -5,
  -5,
  0,
  0,
  0,
  0,
  0,
  0,
  -5,
  -5,
  0,
  0,
  0,
  0,
  0,
  0,
  -5,
  -5,
  0,
  0,
  0,
  0,
  0,
  0,
  -5,
  0,
  0,
  0,
  5,
  5,
  0,
  0,
  0
], ps = [
  -20,
  -10,
  -10,
  -5,
  -5,
  -10,
  -10,
  -20,
  -10,
  0,
  0,
  0,
  0,
  0,
  0,
  -10,
  -10,
  0,
  5,
  5,
  5,
  5,
  0,
  -10,
  -5,
  0,
  5,
  5,
  5,
  5,
  0,
  -5,
  0,
  0,
  5,
  5,
  5,
  5,
  0,
  -5,
  -10,
  5,
  5,
  5,
  5,
  5,
  0,
  -10,
  -10,
  0,
  5,
  0,
  0,
  0,
  0,
  -10,
  -20,
  -10,
  -10,
  -5,
  -5,
  -10,
  -10,
  -20
], ys = [
  -30,
  -40,
  -40,
  -50,
  -50,
  -40,
  -40,
  -30,
  -30,
  -40,
  -40,
  -50,
  -50,
  -40,
  -40,
  -30,
  -30,
  -40,
  -40,
  -50,
  -50,
  -40,
  -40,
  -30,
  -30,
  -40,
  -40,
  -50,
  -50,
  -40,
  -40,
  -30,
  -20,
  -30,
  -30,
  -40,
  -40,
  -30,
  -30,
  -20,
  -10,
  -20,
  -20,
  -20,
  -20,
  -20,
  -20,
  -10,
  20,
  20,
  0,
  0,
  0,
  0,
  20,
  20,
  20,
  30,
  10,
  0,
  0,
  10,
  30,
  20
], _s = { p: fs, n: hs, b: ds, r: gs, q: ps, k: ys };
function ms(t) {
  return (7 - Math.floor(t / 8)) * 8 + t % 8;
}
function vs() {
  let t = 0;
  const e = C.board();
  for (let r = 0; r < e.length; r += 1)
    for (let n = 0; n < e[r].length; n += 1) {
      const i = e[r][n];
      if (!i) continue;
      const s = r * 8 + n, o = i.color === "b" ? ms(s) : s, a = ce[i.type] + (_s[i.type]?.[o] ?? 0);
      t += i.color === "b" ? a : -a;
    }
  return t;
}
function bs() {
  let t = 0, e = 0;
  for (const r of C.board())
    for (const n of r)
      n && (n.color === "w" ? t += ce[n.type] ?? 0 : e += ce[n.type] ?? 0);
  return t - e;
}
function ks() {
  const t = bs();
  if (Math.abs(t) < 50) return "Even";
  const e = Math.abs(t) / 100;
  return `${t > 0 ? "White" : "Black"} +${Number.isInteger(e) ? e : e.toFixed(1)}`;
}
function Sr(t) {
  let e = 0;
  return t.captured && (e += ce[t.captured] * 10 - ce[t.piece]), t.promotion && (e += ce[t.promotion] * 8), (t.flags & 32 || t.flags & 64) && (e += 80), e;
}
function Lr() {
  return Dr().sort((t, e) => Sr(e) - Sr(t));
}
function Ur(t) {
  ls(t);
}
function Kr() {
  cs();
}
function Fr(t, e, r, n) {
  if (t <= 0)
    return Me() && Dr().length === 0 ? C.turn() === "b" ? -1e6 + n : 1e6 - n : vs();
  const i = C.turn() === "b", s = Lr();
  if (!s.length)
    return Me() ? i ? -1e6 + n : 1e6 - n : 0;
  let o = i ? -1 / 0 : 1 / 0;
  for (const a of s) {
    Ur(a);
    const d = Fr(t - 1, e, r, n + 1);
    if (Kr(), i ? (o = Math.max(o, d), e = Math.max(e, d)) : (o = Math.min(o, d), r = Math.min(r, d)), e >= r) break;
  }
  return o;
}
function zr() {
  const t = Ye();
  if (!t.length) return null;
  let e = t[0], r = -1 / 0;
  for (const n of t) {
    const i = Ge.indexOf(n.to[0]), s = Number(n.to[1]) - 1;
    let a = (7 - (Math.abs(i - 3.5) + Math.abs(s - 3.5))) * 3;
    n.captured && (a += ce[n.captured] * 1.2 - ce[n.piece] * 0.08), n.promotion && (a += ce[n.promotion] * 0.9), n.san.includes("#") ? a += 1e5 : n.san.includes("+") && (a += 120), (n.flags.includes("k") || n.flags.includes("q")) && (a += 60), a > r && (r = a, e = n);
  }
  return e;
}
function ws(t = "hard") {
  if (t === "easy") {
    const o = Ye();
    if (!o.length) return null;
    const a = zr();
    return Math.random() < 0.28 ? o[Math.floor(Math.random() * Math.min(8, o.length))] : a;
  }
  const e = Lr();
  if (!e.length) return null;
  const r = t === "hard" ? 2 : 1, n = [];
  let i = -1 / 0;
  for (const o of e) {
    Ur(o);
    const a = Fr(r - 1, i, 1 / 0, 1);
    Kr(), n.push({ move: o, score: a }), i = Math.max(i, a);
  }
  n.sort((o, a) => a.score - o.score);
  let s = n[0].move;
  if (t === "normal") {
    const o = n[0]?.score ?? 0, a = n.filter((d) => o - d.score <= 12);
    s = (a[Math.floor(Math.random() * a.length)] ?? n[0]).move;
  }
  return { from: Ir(s.from), to: Ir(s.to), promotion: s.promotion };
}
function Hr() {
  if (ae.value = null, le.value = null, oe.value += 1, !Ne() && ne.value === "ai" && C.turn() === "b") {
    const t = ws(ge.value);
    t && (C.move({ from: t.from, to: t.to, promotion: t.promotion }), oe.value += 1);
  }
  gt();
}
function As(t, e) {
  const r = Ye(t).filter((s) => s.to === e);
  if (!r.length) {
    Y.value = "That destination is not legal for the selected piece.";
    return;
  }
  if (r.filter((s) => s.promotion).length) {
    le.value = { from: t, to: e }, Y.value = "Choose the promotion piece in the side panel.", oe.value += 1;
    return;
  }
  const i = r[0];
  C.move({ from: i.from, to: i.to }), Hr();
}
function ot(t) {
  const e = le.value;
  if (e)
    try {
      C.move({ from: e.from, to: e.to, promotion: t }), Hr();
    } catch {
      le.value = null, gt();
    }
}
function Is(t) {
  if (Ne() || le.value || ne.value === "ai" && C.turn() !== "w") return;
  const e = C.get(t), r = ae.value;
  if (r) {
    if (r === t) {
      ae.value = null, gt();
      return;
    }
    if (Ye(r).some((n) => n.to === t)) {
      As(r, t);
      return;
    }
  }
  if (e && e.color === C.turn()) {
    ae.value = t, Y.value = `${Ie(e.color)} ${e.type.toUpperCase()} selected on ${t}. Legal destinations are marked.`, oe.value += 1;
    return;
  }
  r && (Y.value = "That destination is not legal for the selected piece.");
}
function Ss() {
  if (Ne() || le.value || ne.value === "ai" && C.turn() !== "w") return;
  const t = zr();
  t && (ae.value = t.from, Y.value = `Hint: ${Ie(C.turn())} can play ${t.san} (${t.from} → ${t.to}).`, oe.value += 1);
}
function Er(t = ne.value) {
  ne.value = t, C.reset(), ae.value = null, le.value = null, oe.value += 1, Y.value = t === "ai" ? "White to move. Select a piece to see its legal moves." : "White to move. Local two-player game.";
}
function Es() {
  if (le.value) {
    le.value = null, gt();
    return;
  }
  const t = C.history({ verbose: !0 });
  if (!t.length) {
    Y.value = "There is no move to undo.";
    return;
  }
  const e = t[t.length - 1], r = ne.value === "ai" && e.color === "b" && t.length >= 2 ? 2 : 1;
  for (let n = 0; n < r; n += 1) C.undo();
  ae.value = null, oe.value += 1, Y.value = `Undid ${r === 2 ? "the last round" : "the last move"}. ${Ie(C.turn())} to move.`;
}
function Cs(t) {
  const e = t;
  if (!e || typeof e.x != "number" || typeof e.y != "number") return null;
  const r = ee.scale || 1, n = e.x / r, i = e.y / r, s = Math.floor((n - se) / Q), o = Math.floor((i - se) / Q);
  return Br(s, o);
}
async function Ps() {
  try {
    const e = (await H.App.getHostInfo())?.viewport, r = typeof e?.width == "number" && e.width > 0 ? e.width : 1150, n = typeof e?.height == "number" && e.height > 0 ? e.height : 760, i = r < 560 ? 150 : r < 760 ? 200 : 272;
    ee.panelWidth = i;
    const s = Math.max(80, r - i - 54), o = Math.max(180, n - 16), a = Math.max(0.18, Math.min(1.08, Math.min(s / Pe, o / Pe)));
    ee.scale = a, ee.offsetX = 12 + Math.max(0, (s - Pe * a) / 2), ee.offsetY = 8 + Math.max(0, (o - Pe * a) / 2);
  } catch {
    ee.scale = 0.9, ee.offsetX = 20, ee.offsetY = 8;
  }
  Mr.value += 1;
}
function re(t, e, r = "outline", n = t) {
  return q.button({
    label: n,
    variant: r,
    onPress: e,
    children: [
      q.row({ paddingHorizontal: 11, paddingVertical: 7, main: "center", cross: "center" }, [
        q.text({ content: t, size: 12, weight: r === "primary" ? 700 : 550 })
      ])
    ]
  });
}
function De(t, e) {
  return q.row({ main: "space-between", cross: "center" }, [
    q.text({ content: t, size: 12, color: Ee }),
    q.text({ content: e, size: 12, weight: 650, color: ft })
  ]);
}
H.ready(async () => {
  async function t() {
    await Ps(), await H.UI.setPopupVisible("main", !0);
  }
  await H.App.registerToolbarItem(
    { key: "chess-game", label: "Open Chess", icon: "grid-4x4" },
    t
  ), await H.App.registerCommandPalette(
    { key: "chess-game-open", label: "Chess: open game" },
    t
  ), await H.UI.popup({ key: "main", title: "Chess", width: 1, height: 1, chrome: "frameless" }, () => {
    oe.value, Mr.value;
    const e = ee.scale, r = (v) => v * e, n = (v) => Math.max(1, Math.round(r(v))), i = (v) => {
      const O = as(v);
      return { x: r(O.x), y: r(O.y) };
    }, s = [
      q.positioned({
        key: "board-surface",
        x: 0,
        y: 0,
        child: q.column({ width: n(Pe), height: n(Pe), background: "#5b3822", borderColor: Ji, borderWidth: n(2), cornerRadius: n(14), shadow: !0 }, [])
      })
    ], o = C.turn(), a = ae.value ? Ye(ae.value) : [], d = /* @__PURE__ */ new Map();
    for (const v of a) {
      const O = d.get(v.to) ?? [];
      O.push(v), d.set(v.to, O);
    }
    const g = C.history({ verbose: !0 }), _ = g.length ? g[g.length - 1] : null, I = Me() ? us(o) : null;
    for (let v = 0; v < 8; v += 1)
      for (let O = 0; O < 8; O += 1) {
        const R = Br(O, v);
        if (!R) continue;
        const W = C.get(R), _e = r(se + O * Q), Ze = r(se + v * Q);
        let me = (O + v) % 2 === (we.value === "white" ? 0 : 1) ? Qi : Gi;
        _ && (_.from === R || _.to === R) && (me = Yi), ae.value === R && (me = Zi), I === R && (me = Xi), s.push(q.positioned({
          key: `square-${R}`,
          x: _e,
          y: Ze,
          child: q.column({ width: n(Q), height: n(Q), main: "center", cross: "center", background: me }, W ? [
            q.text({
              content: is[`${W.color}${W.type}`],
              size: n(40),
              weight: 700,
              color: W.color === "w" ? rs : ns
            })
          ] : [])
        }));
      }
    for (const [v, O] of d) {
      const R = i(v), W = !!C.get(v) || O.some((_e) => typeof _e.isEnPassant == "function" ? _e.isEnPassant() : _e.flags.includes("e"));
      s.push(q.positioned({
        key: `dest-${v}`,
        x: R.x - r(W ? 19 : 8),
        y: R.y - r(W ? 19 : 8),
        child: q.circle({
          diameter: n(W ? 38 : 16),
          fill: W ? "#00000000" : "#38bdf899",
          stroke: W ? wr : "#0f766e",
          strokeWidth: W ? n(3) : 1
        })
      }));
    }
    for (let v = 0; v < 8; v += 1) {
      const O = we.value === "white" ? v : 7 - v;
      s.push(q.positioned({
        key: `file-${v}`,
        x: r(se + v * Q + Q / 2 - 4),
        y: r(se + Or + 6),
        child: q.text({ content: Ge[O], size: n(10), weight: 700, color: "#d6c4a8" })
      }));
      const R = we.value === "white" ? 8 - v : v + 1;
      s.push(q.positioned({
        key: `rank-${v}`,
        x: r(9),
        y: r(se + v * Q + Q / 2 - 6),
        child: q.text({ content: String(R), size: n(10), weight: 700, color: "#d6c4a8" })
      }));
    }
    const p = g.slice(-8).reverse().map((v, O) => {
      const R = g.length - O;
      return q.row({ gap: 8, main: "space-between" }, [
        q.text({ content: `${R}. ${Ie(v.color)}`, size: 12, color: ft }),
        q.text({ content: v.san, size: 12, weight: 650, color: Ee, mono: !0 })
      ]);
    }), b = le.value ? [
      q.text({ content: "Promote to", size: 11, weight: 700, color: Ee }),
      q.row({ gap: 8, flexWrap: !0 }, [
        re("Queen", () => ot("q"), "primary"),
        re("Rook", () => ot("r"), "outline"),
        re("Bishop", () => ot("b"), "outline"),
        re("Knight", () => ot("n"), "outline")
      ])
    ] : [], T = q.column({ gap: 13, padding: 18, width: ee.panelWidth, background: es, borderColor: ts, borderWidth: 1, cornerRadius: 18, shadow: !0 }, [
      q.row({ main: "space-between", cross: "center" }, [
        q.column({ gap: 3 }, [
          q.text({ content: "Chess", size: 22, weight: 750, color: ft }),
          q.text({ content: ne.value === "ai" ? "VS COMPUTER" : "TWO PLAYERS", size: 10, weight: 750, color: wr })
        ]),
        re("Close", () => void H.UI.setPopupVisible("main", !1), "ghost", "Close Chess")
      ]),
      q.text({ content: Y.value, size: 13, color: Ne() ? "#fda4af" : ft, lineHeight: 19 }),
      q.column({ gap: 7 }, [
        De("Turn", Ne() ? "Finished" : Ie(C.turn())),
        De("Half moves", String(g.length)),
        De("Check", Me() ? Ie(C.turn()) : "—"),
        De("Material", ks()),
        De("Computer", ne.value === "ai" ? ge.value[0].toUpperCase() + ge.value.slice(1) : "Off")
      ]),
      ...b,
      q.row({ gap: 8, flexWrap: !0 }, [
        re("New game", () => Er(), "primary"),
        re("Undo", Es, "outline"),
        re("Hint", Ss, "outline"),
        re("Flip", () => {
          we.value = we.value === "white" ? "black" : "white", oe.value += 1;
        }, "outline"),
        re(ne.value === "ai" ? "Two players" : "Vs computer", () => Er(ne.value === "ai" ? "local" : "ai"), "outline", "Switch game mode"),
        re(`AI ${ge.value}`, () => {
          ge.value = ge.value === "easy" ? "normal" : ge.value === "normal" ? "hard" : "easy", Y.value = `Computer difficulty set to ${ge.value}.`, oe.value += 1;
        }, "outline", "Switch computer difficulty")
      ]),
      q.column({ gap: 7 }, [
        q.text({ content: "LATEST MOVES", size: 10, weight: 750, color: Ee }),
        ...p.length ? p : [q.text({ content: "No moves yet.", size: 12, color: Ee })]
      ]),
      q.text({ content: "Select a piece. Dots are moves; rings are captures.", size: 11, color: Ee, lineHeight: 16 })
    ]);
    return q.overlay([
      q.canvas({
        children: s,
        background: "#121416",
        offsetX: ee.offsetX,
        offsetY: ee.offsetY,
        scale: 1,
        onPointer: (v) => {
          const O = v, R = Cs(v);
          O?.type === "up" && R && Is(R);
        }
      }),
      q.align({ alignment: "top-trailing", child: q.column({ padding: 18 }, [T]) })
    ]);
  });
});
export {
  xs as run
};
