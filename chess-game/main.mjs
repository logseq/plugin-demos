var Dn = Object.defineProperty;
var Ln = (r, e, t) => e in r ? Dn(r, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : r[e] = t;
var j = (r, e, t) => Ln(r, typeof e != "symbol" ? e + "" : e, t);
function Un(r) {
  return r !== null ? { comment: r, variations: [] } : { variations: [] };
}
function Kn(r, e, t, n, i) {
  const s = { move: r, variations: i };
  return e && (s.suffix = e), t && (s.nag = t), n !== null && (s.comment = n), s;
}
function Fn(...r) {
  const [e, ...t] = r;
  let n = e;
  for (const i of t)
    i !== null && (n.variations = [i, ...i.variations], i.variations = [], n = i);
  return e;
}
function zn(r, e) {
  if (e.marker && e.marker.comment) {
    let t = e.root;
    for (; ; ) {
      const n = t.variations[0];
      if (!n) {
        t.comment = e.marker.comment;
        break;
      }
      t = n;
    }
  }
  return {
    headers: r,
    root: e.root,
    result: (e.marker && e.marker.result) ?? void 0
  };
}
function Wn(r, e) {
  function t() {
    this.constructor = r;
  }
  t.prototype = e.prototype, r.prototype = new t();
}
function xe(r, e, t, n) {
  var i = Error.call(this, r);
  return Object.setPrototypeOf && Object.setPrototypeOf(i, xe.prototype), i.expected = e, i.found = t, i.location = n, i.name = "SyntaxError", i;
}
Wn(xe, Error);
function yt(r, e, t) {
  return t = t || " ", r.length > e ? r : (e -= r.length, t += t.repeat(e), r + t.slice(0, e));
}
xe.prototype.format = function(r) {
  var e = "Error: " + this.message;
  if (this.location) {
    var t = null, n;
    for (n = 0; n < r.length; n++)
      if (r[n].source === this.location.source) {
        t = r[n].text.split(/\r\n|\n|\r/g);
        break;
      }
    var i = this.location.start, s = this.location.source && typeof this.location.source.offset == "function" ? this.location.source.offset(i) : i, o = this.location.source + ":" + s.line + ":" + s.column;
    if (t) {
      var l = this.location.end, d = yt("", s.line.toString().length, " "), g = t[i.line - 1], _ = i.line === l.line ? l.column : g.length + 1, I = _ - i.column || 1;
      e += `
 --> ` + o + `
` + d + ` |
` + s.line + " | " + g + `
` + d + " | " + yt("", i.column - 1, " ") + yt("", I, "^");
    } else
      e += `
 at ` + o;
  }
  return e;
};
xe.buildMessage = function(r, e) {
  var t = {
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
    return t[g.type](g);
  }
  function l(g) {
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
  return "Expected " + l(r) + " but " + d(e) + " found.";
};
function Hn(r, e) {
  e = e !== void 0 ? e : {};
  var t = {}, n = e.grammarSource, i = { pgn: nr }, s = nr, o = "[", l = '"', d = "]", g = ".", _ = "O-O-O", I = "O-O", p = "0-0-0", b = "0-0", x = "$", v = "{", O = "}", M = ";", W = "(", pe = ")", We = "1-0", ht = "0-1", ye = "1/2-1/2", Mr = "*", dt = /^[a-zA-Z]/, Lt = /^[^"]/, He = /^[0-9]/, Ut = /^[.]/, Kt = /^[a-zA-Z1-8\-=]/, Br = /^[+#]/, Ft = /^[!?]/, zt = /^[^}]/, Wt = /^[^\r\n]/, Ht = /^[ \t\r\n]/, Dr = X("tag pair"), Lr = U("[", !1), Vt = U('"', !1), Ur = U("]", !1), Kr = X("tag name"), gt = re([["a", "z"], ["A", "Z"]], !1, !1), Fr = X("tag value"), Qt = re(['"'], !0, !1), zr = X("move number"), Ve = re([["0", "9"]], !1, !1), Wr = U(".", !1), Gt = re(["."], !1, !1), Hr = X("standard algebraic notation"), Vr = U("O-O-O", !1), Qr = U("O-O", !1), Gr = U("0-0-0", !1), Yr = U("0-0", !1), Yt = re([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], !1, !1), Zr = re(["+", "#"], !1, !1), Xr = X("suffix annotation"), Zt = re(["!", "?"], !1, !1), Jr = X("NAG"), en = U("$", !1), tn = X("brace comment"), rn = U("{", !1), Xt = re(["}"], !0, !1), nn = U("}", !1), sn = X("rest of line comment"), on = U(";", !1), Jt = re(["\r", `
`], !0, !1), an = X("variation"), ln = U("(", !1), cn = U(")", !1), un = X("game termination marker"), fn = U("1-0", !1), hn = U("0-1", !1), dn = U("1/2-1/2", !1), gn = U("*", !1), pn = X("whitespace"), er = re([" ", "	", "\r", `
`], !1, !1), yn = function(a, f) {
    return zn(a, f);
  }, _n = function(a) {
    return Object.fromEntries(a);
  }, mn = function(a, f) {
    return [a, f];
  }, vn = function(a, f) {
    return { root: a, marker: f };
  }, bn = function(a, f) {
    return Fn(Un(a), ...f.flat());
  }, kn = function(a, f, h, w, A) {
    return Kn(a, f, h, w, A);
  }, wn = function(a) {
    return a;
  }, An = function(a) {
    return a.replace(/[\r\n]+/g, " ");
  }, In = function(a) {
    return a.trim();
  }, Sn = function(a) {
    return a;
  }, En = function(a, f) {
    return { result: a, comment: f };
  }, u = e.peg$currPos | 0, we = [{ line: 1, column: 1 }], te = u, Qe = e.peg$maxFailExpected || [], y = e.peg$silentFails | 0, $e;
  if (e.startRule) {
    if (!(e.startRule in i))
      throw new Error(`Can't start parsing from rule "` + e.startRule + '".');
    s = i[e.startRule];
  }
  function U(a, f) {
    return { type: "literal", text: a, ignoreCase: f };
  }
  function re(a, f, h) {
    return { type: "class", parts: a, inverted: f, ignoreCase: h };
  }
  function Cn() {
    return { type: "end" };
  }
  function X(a) {
    return { type: "other", description: a };
  }
  function tr(a) {
    var f = we[a], h;
    if (f)
      return f;
    if (a >= we.length)
      h = we.length - 1;
    else
      for (h = a; !we[--h]; )
        ;
    for (f = we[h], f = {
      line: f.line,
      column: f.column
    }; h < a; )
      r.charCodeAt(h) === 10 ? (f.line++, f.column = 1) : f.column++, h++;
    return we[a] = f, f;
  }
  function rr(a, f, h) {
    var w = tr(a), A = tr(f), N = {
      source: n,
      start: {
        offset: a,
        line: w.line,
        column: w.column
      },
      end: {
        offset: f,
        line: A.line,
        column: A.column
      }
    };
    return N;
  }
  function k(a) {
    u < te || (u > te && (te = u, Qe = []), Qe.push(a));
  }
  function Pn(a, f, h) {
    return new xe(
      xe.buildMessage(a, f),
      a,
      f,
      h
    );
  }
  function nr() {
    var a, f, h;
    return a = u, f = qn(), h = $n(), a = yn(f, h), a;
  }
  function qn() {
    var a, f, h;
    for (a = u, f = [], h = ir(); h !== t; )
      f.push(h), h = ir();
    return h = H(), a = _n(f), a;
  }
  function ir() {
    var a, f, h, w, A, N, _e;
    return y++, a = u, H(), r.charCodeAt(u) === 91 ? (f = o, u++) : (f = t, y === 0 && k(Lr)), f !== t ? (H(), h = xn(), h !== t ? (H(), r.charCodeAt(u) === 34 ? (w = l, u++) : (w = t, y === 0 && k(Vt)), w !== t ? (A = Tn(), r.charCodeAt(u) === 34 ? (N = l, u++) : (N = t, y === 0 && k(Vt)), N !== t ? (H(), r.charCodeAt(u) === 93 ? (_e = d, u++) : (_e = t, y === 0 && k(Ur)), _e !== t ? a = mn(h, A) : (u = a, a = t)) : (u = a, a = t)) : (u = a, a = t)) : (u = a, a = t)) : (u = a, a = t), y--, a === t && y === 0 && k(Dr), a;
  }
  function xn() {
    var a, f, h;
    if (y++, a = u, f = [], h = r.charAt(u), dt.test(h) ? u++ : (h = t, y === 0 && k(gt)), h !== t)
      for (; h !== t; )
        f.push(h), h = r.charAt(u), dt.test(h) ? u++ : (h = t, y === 0 && k(gt));
    else
      f = t;
    return f !== t ? a = r.substring(a, u) : a = f, y--, a === t && (f = t, y === 0 && k(Kr)), a;
  }
  function Tn() {
    var a, f, h;
    for (y++, a = u, f = [], h = r.charAt(u), Lt.test(h) ? u++ : (h = t, y === 0 && k(Qt)); h !== t; )
      f.push(h), h = r.charAt(u), Lt.test(h) ? u++ : (h = t, y === 0 && k(Qt));
    return a = r.substring(a, u), y--, f = t, y === 0 && k(Fr), a;
  }
  function $n() {
    var a, f, h;
    return a = u, f = sr(), H(), h = Bn(), h === t && (h = null), H(), a = vn(f, h), a;
  }
  function sr() {
    var a, f, h, w;
    for (a = u, f = pt(), f === t && (f = null), h = [], w = or(); w !== t; )
      h.push(w), w = or();
    return a = bn(f, h), a;
  }
  function or() {
    var a, f, h, w, A, N, _e, Ge;
    if (a = u, H(), On(), H(), f = Nn(), f !== t) {
      for (h = jn(), h === t && (h = null), w = [], A = ar(); A !== t; )
        w.push(A), A = ar();
      for (A = H(), N = pt(), N === t && (N = null), _e = [], Ge = lr(); Ge !== t; )
        _e.push(Ge), Ge = lr();
      a = kn(f, h, w, N, _e);
    } else
      u = a, a = t;
    return a;
  }
  function On() {
    var a, f, h, w, A, N;
    for (y++, a = u, f = [], h = r.charAt(u), He.test(h) ? u++ : (h = t, y === 0 && k(Ve)); h !== t; )
      f.push(h), h = r.charAt(u), He.test(h) ? u++ : (h = t, y === 0 && k(Ve));
    if (r.charCodeAt(u) === 46 ? (h = g, u++) : (h = t, y === 0 && k(Wr)), h !== t) {
      for (w = H(), A = [], N = r.charAt(u), Ut.test(N) ? u++ : (N = t, y === 0 && k(Gt)); N !== t; )
        A.push(N), N = r.charAt(u), Ut.test(N) ? u++ : (N = t, y === 0 && k(Gt));
      f = [f, h, w, A], a = f;
    } else
      u = a, a = t;
    return y--, a === t && (f = t, y === 0 && k(zr)), a;
  }
  function Nn() {
    var a, f, h, w, A, N;
    if (y++, a = u, f = u, r.substr(u, 5) === _ ? (h = _, u += 5) : (h = t, y === 0 && k(Vr)), h === t && (r.substr(u, 3) === I ? (h = I, u += 3) : (h = t, y === 0 && k(Qr)), h === t && (r.substr(u, 5) === p ? (h = p, u += 5) : (h = t, y === 0 && k(Gr)), h === t && (r.substr(u, 3) === b ? (h = b, u += 3) : (h = t, y === 0 && k(Yr)), h === t))))
      if (h = u, w = r.charAt(u), dt.test(w) ? u++ : (w = t, y === 0 && k(gt)), w !== t) {
        if (A = [], N = r.charAt(u), Kt.test(N) ? u++ : (N = t, y === 0 && k(Yt)), N !== t)
          for (; N !== t; )
            A.push(N), N = r.charAt(u), Kt.test(N) ? u++ : (N = t, y === 0 && k(Yt));
        else
          A = t;
        A !== t ? (w = [w, A], h = w) : (u = h, h = t);
      } else
        u = h, h = t;
    return h !== t ? (w = r.charAt(u), Br.test(w) ? u++ : (w = t, y === 0 && k(Zr)), w === t && (w = null), h = [h, w], f = h) : (u = f, f = t), f !== t ? a = r.substring(a, u) : a = f, y--, a === t && (f = t, y === 0 && k(Hr)), a;
  }
  function jn() {
    var a, f, h;
    for (y++, a = u, f = [], h = r.charAt(u), Ft.test(h) ? u++ : (h = t, y === 0 && k(Zt)); h !== t; )
      f.push(h), f.length >= 2 ? h = t : (h = r.charAt(u), Ft.test(h) ? u++ : (h = t, y === 0 && k(Zt)));
    return f.length < 1 ? (u = a, a = t) : a = f, y--, a === t && (f = t, y === 0 && k(Xr)), a;
  }
  function ar() {
    var a, f, h, w, A;
    if (y++, a = u, H(), r.charCodeAt(u) === 36 ? (f = x, u++) : (f = t, y === 0 && k(en)), f !== t) {
      if (h = u, w = [], A = r.charAt(u), He.test(A) ? u++ : (A = t, y === 0 && k(Ve)), A !== t)
        for (; A !== t; )
          w.push(A), A = r.charAt(u), He.test(A) ? u++ : (A = t, y === 0 && k(Ve));
      else
        w = t;
      w !== t ? h = r.substring(h, u) : h = w, h !== t ? a = wn(h) : (u = a, a = t);
    } else
      u = a, a = t;
    return y--, a === t && y === 0 && k(Jr), a;
  }
  function pt() {
    var a;
    return a = Rn(), a === t && (a = Mn()), a;
  }
  function Rn() {
    var a, f, h, w, A;
    if (y++, a = u, r.charCodeAt(u) === 123 ? (f = v, u++) : (f = t, y === 0 && k(rn)), f !== t) {
      for (h = u, w = [], A = r.charAt(u), zt.test(A) ? u++ : (A = t, y === 0 && k(Xt)); A !== t; )
        w.push(A), A = r.charAt(u), zt.test(A) ? u++ : (A = t, y === 0 && k(Xt));
      h = r.substring(h, u), r.charCodeAt(u) === 125 ? (w = O, u++) : (w = t, y === 0 && k(nn)), w !== t ? a = An(h) : (u = a, a = t);
    } else
      u = a, a = t;
    return y--, a === t && (f = t, y === 0 && k(tn)), a;
  }
  function Mn() {
    var a, f, h, w, A;
    if (y++, a = u, r.charCodeAt(u) === 59 ? (f = M, u++) : (f = t, y === 0 && k(on)), f !== t) {
      for (h = u, w = [], A = r.charAt(u), Wt.test(A) ? u++ : (A = t, y === 0 && k(Jt)); A !== t; )
        w.push(A), A = r.charAt(u), Wt.test(A) ? u++ : (A = t, y === 0 && k(Jt));
      h = r.substring(h, u), a = In(h);
    } else
      u = a, a = t;
    return y--, a === t && (f = t, y === 0 && k(sn)), a;
  }
  function lr() {
    var a, f, h, w;
    return y++, a = u, H(), r.charCodeAt(u) === 40 ? (f = W, u++) : (f = t, y === 0 && k(ln)), f !== t ? (h = sr(), h !== t ? (H(), r.charCodeAt(u) === 41 ? (w = pe, u++) : (w = t, y === 0 && k(cn)), w !== t ? a = Sn(h) : (u = a, a = t)) : (u = a, a = t)) : (u = a, a = t), y--, a === t && y === 0 && k(an), a;
  }
  function Bn() {
    var a, f, h;
    return y++, a = u, r.substr(u, 3) === We ? (f = We, u += 3) : (f = t, y === 0 && k(fn)), f === t && (r.substr(u, 3) === ht ? (f = ht, u += 3) : (f = t, y === 0 && k(hn)), f === t && (r.substr(u, 7) === ye ? (f = ye, u += 7) : (f = t, y === 0 && k(dn)), f === t && (r.charCodeAt(u) === 42 ? (f = Mr, u++) : (f = t, y === 0 && k(gn))))), f !== t ? (H(), h = pt(), h === t && (h = null), a = En(f, h)) : (u = a, a = t), y--, a === t && (f = t, y === 0 && k(un)), a;
  }
  function H() {
    var a, f;
    for (y++, a = [], f = r.charAt(u), Ht.test(f) ? u++ : (f = t, y === 0 && k(er)); f !== t; )
      a.push(f), f = r.charAt(u), Ht.test(f) ? u++ : (f = t, y === 0 && k(er));
    return y--, f = t, y === 0 && k(pn), a;
  }
  if ($e = s(), e.peg$library)
    return (
      /** @type {any} */
      {
        peg$result: $e,
        peg$currPos: u,
        peg$FAILED: t,
        peg$maxFailExpected: Qe,
        peg$maxFailPos: te
      }
    );
  if ($e !== t && u === r.length)
    return $e;
  throw $e !== t && u < r.length && k(Cn()), Pn(
    Qe,
    te < r.length ? r.charAt(te) : null,
    te < r.length ? rr(te, te + 1) : rr(te, te)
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
const tt = 0xffffffffffffffffn;
function _t(r, e) {
  return (r << e | r >> 64n - e) & 0xffffffffffffffffn;
}
function cr(r, e) {
  return r * e & tt;
}
function Vn(r) {
  return function() {
    let e = BigInt(r & tt), t = BigInt(r >> 64n & tt);
    const n = cr(_t(cr(e, 5n), 7n), 9n);
    return t ^= e, e = (_t(e, 24n) ^ t ^ t << 16n) & tt, t = _t(t, 37n), r = t << 64n | e, n;
  };
}
const lt = Vn(0xa187eb39cdcaed8f31c4b365b102e01en), Qn = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => lt()))), Gn = Array.from({ length: 8 }, () => lt()), Yn = Array.from({ length: 16 }, () => lt()), mt = lt(), z = "w", Y = "b", B = "p", Pt = "n", rt = "b", je = "r", he = "q", L = "k", vt = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
class Ye {
  constructor(e, t) {
    j(this, "color");
    j(this, "from");
    j(this, "to");
    j(this, "piece");
    j(this, "captured");
    j(this, "promotion");
    /**
     * @deprecated This field is deprecated and will be removed in version 2.0.0.
     * Please use move descriptor functions instead: `isCapture`, `isPromotion`,
     * `isEnPassant`, `isKingsideCastle`, `isQueensideCastle`, `isCastle`, and
     * `isBigPawn`
     */
    j(this, "flags");
    j(this, "san");
    j(this, "lan");
    j(this, "before");
    j(this, "after");
    const { color: n, piece: i, from: s, to: o, flags: l, captured: d, promotion: g } = t, _ = K(s), I = K(o);
    this.color = n, this.piece = i, this.from = _, this.to = I, this.san = e._moveToSan(t, e._moves({ legal: !0 })), this.lan = _ + I, this.before = e.fen(), e._makeMove(t), this.after = e.fen(), e._undoMove(), this.flags = "";
    for (const p in E)
      E[p] & l && (this.flags += me[p]);
    d && (this.captured = d), g && (this.promotion = g, this.lan += g);
  }
  isCapture() {
    return this.flags.indexOf(me.CAPTURE) > -1;
  }
  isPromotion() {
    return this.flags.indexOf(me.PROMOTION) > -1;
  }
  isEnPassant() {
    return this.flags.indexOf(me.EP_CAPTURE) > -1;
  }
  isKingsideCastle() {
    return this.flags.indexOf(me.KSIDE_CASTLE) > -1;
  }
  isQueensideCastle() {
    return this.flags.indexOf(me.QSIDE_CASTLE) > -1;
  }
  isBigPawn() {
    return this.flags.indexOf(me.BIG_PAWN) > -1;
  }
}
const F = -1, me = {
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
}, qt = {
  Event: "?",
  Site: "?",
  Date: "????.??.??",
  Round: "?",
  White: "?",
  Black: "?",
  Result: "*"
}, Zn = {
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
}, Xn = {
  ...qt,
  ...Zn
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
}, bt = {
  b: [16, 32, 17, 15],
  w: [-16, -32, -17, -15]
}, ur = {
  n: [-18, -33, -31, -14, 18, 33, 31, 14],
  b: [-17, -15, 17, 15],
  r: [-16, 1, 16, -1],
  q: [-17, -16, -15, 1, 17, 16, 15, -1],
  k: [-17, -16, -15, 1, 17, 16, 15, -1]
}, Jn = [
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
], ei = [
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
], ti = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 }, ri = "pnbrqkPNBRQK", fr = [Pt, rt, je, he], ni = 7, ii = 6, si = 1, oi = 0, Ze = {
  [L]: E.KSIDE_CASTLE,
  [he]: E.QSIDE_CASTLE
}, ce = {
  w: [
    { square: S.a1, flag: E.QSIDE_CASTLE },
    { square: S.h1, flag: E.KSIDE_CASTLE }
  ],
  b: [
    { square: S.a8, flag: E.QSIDE_CASTLE },
    { square: S.h8, flag: E.KSIDE_CASTLE }
  ]
}, ai = { b: si, w: ii }, kt = "--";
function ke(r) {
  return r >> 4;
}
function Ke(r) {
  return r & 15;
}
function Ir(r) {
  return "0123456789".indexOf(r) !== -1;
}
function K(r) {
  const e = Ke(r), t = ke(r);
  return "abcdefgh".substring(e, e + 1) + "87654321".substring(t, t + 1);
}
function Oe(r) {
  return r === z ? Y : z;
}
function li(r) {
  const e = r.split(/\s+/);
  if (e.length !== 6)
    return {
      ok: !1,
      error: "Invalid FEN: must contain six space-delimited fields"
    };
  const t = parseInt(e[5], 10);
  if (isNaN(t) || t <= 0)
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
    let l = 0, d = !1;
    for (let g = 0; g < i[o].length; g++)
      if (Ir(i[o][g])) {
        if (d)
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (consecutive number)"
          };
        l += parseInt(i[o][g], 10), d = !0;
      } else {
        if (!/^[prnbqkPRNBQK]$/.test(i[o][g]))
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (invalid piece)"
          };
        l += 1, d = !1;
      }
    if (l !== 8)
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
  for (const { color: o, regex: l } of s) {
    if (!l.test(e[0]))
      return { ok: !1, error: `Invalid FEN: missing ${o} king` };
    if ((e[0].match(l) || []).length > 1)
      return { ok: !1, error: `Invalid FEN: too many ${o} kings` };
  }
  return Array.from(i[0] + i[7]).some((o) => o.toUpperCase() === "P") ? {
    ok: !1,
    error: "Invalid FEN: some pawns are on the edge rows"
  } : { ok: !0 };
}
function ci(r, e) {
  const t = r.from, n = r.to, i = r.piece;
  let s = 0, o = 0, l = 0;
  for (let d = 0, g = e.length; d < g; d++) {
    const _ = e[d].from, I = e[d].to, p = e[d].piece;
    i === p && t !== _ && n === I && (s++, ke(t) === ke(_) && o++, Ke(t) === Ke(_) && l++);
  }
  return s > 0 ? o > 0 && l > 0 ? K(t) : l > 0 ? K(t).charAt(1) : K(t).charAt(0) : "";
}
function ue(r, e, t, n, i, s = void 0, o = E.NORMAL) {
  const l = ke(n);
  if (i === B && (l === ni || l === oi))
    for (let d = 0; d < fr.length; d++) {
      const g = fr[d];
      r.push({
        color: e,
        from: t,
        to: n,
        piece: i,
        captured: s,
        promotion: g,
        flags: o | E.PROMOTION
      });
    }
  else
    r.push({
      color: e,
      from: t,
      to: n,
      piece: i,
      captured: s,
      flags: o
    });
}
function hr(r) {
  let e = r.charAt(0);
  return e >= "a" && e <= "h" ? r.match(/[a-h]\d.*[a-h]\d/) ? void 0 : B : (e = e.toLowerCase(), e === "o" ? L : e);
}
function wt(r) {
  return r.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
}
class ui {
  constructor(e = vt, { skipValidation: t = !1 } = {}) {
    j(this, "_board", new Array(128));
    j(this, "_turn", z);
    j(this, "_header", {});
    j(this, "_kings", { w: F, b: F });
    j(this, "_epSquare", -1);
    j(this, "_halfMoves", 0);
    j(this, "_moveNumber", 0);
    j(this, "_history", []);
    j(this, "_comments", {});
    j(this, "_castling", { w: 0, b: 0 });
    j(this, "_hash", 0n);
    // tracks number of times a position has been seen for repetition checking
    j(this, "_positionCount", /* @__PURE__ */ new Map());
    this.load(e, { skipValidation: t });
  }
  clear({ preserveHeaders: e = !1 } = {}) {
    this._board = new Array(128), this._kings = { w: F, b: F }, this._turn = z, this._castling = { w: 0, b: 0 }, this._epSquare = F, this._halfMoves = 0, this._moveNumber = 1, this._history = [], this._comments = {}, this._header = e ? this._header : { ...Xn }, this._hash = this._computeHash(), this._positionCount = /* @__PURE__ */ new Map(), this._header.SetUp = null, this._header.FEN = null;
  }
  load(e, { skipValidation: t = !1, preserveHeaders: n = !1 } = {}) {
    let i = e.split(/\s+/);
    if (i.length >= 2 && i.length < 6) {
      const l = ["-", "-", "0", "1"];
      e = i.concat(l.slice(-(6 - i.length))).join(" ");
    }
    if (i = e.split(/\s+/), !t) {
      const { ok: l, error: d } = li(e);
      if (!l)
        throw new Error(d);
    }
    const s = i[0];
    let o = 0;
    this.clear({ preserveHeaders: n });
    for (let l = 0; l < s.length; l++) {
      const d = s.charAt(l);
      if (d === "/")
        o += 8;
      else if (Ir(d))
        o += parseInt(d, 10);
      else {
        const g = d < "a" ? z : Y;
        this._put({ type: d.toLowerCase(), color: g }, K(o)), o++;
      }
    }
    this._turn = i[1], i[2].indexOf("K") > -1 && (this._castling.w |= E.KSIDE_CASTLE), i[2].indexOf("Q") > -1 && (this._castling.w |= E.QSIDE_CASTLE), i[2].indexOf("k") > -1 && (this._castling.b |= E.KSIDE_CASTLE), i[2].indexOf("q") > -1 && (this._castling.b |= E.QSIDE_CASTLE), this._epSquare = i[3] === "-" ? F : S[i[3]], this._halfMoves = parseInt(i[4], 10), this._moveNumber = parseInt(i[5], 10), this._hash = this._computeHash(), this._updateSetup(e), this._incPositionCount();
  }
  fen({ forceEnpassantSquare: e = !1 } = {}) {
    let t = 0, n = "";
    for (let o = S.a8; o <= S.h1; o++) {
      if (this._board[o]) {
        t > 0 && (n += t, t = 0);
        const { color: l, type: d } = this._board[o];
        n += l === z ? d.toUpperCase() : d.toLowerCase();
      } else
        t++;
      o + 1 & 136 && (t > 0 && (n += t), o !== S.h1 && (n += "/"), t = 0, o += 8);
    }
    let i = "";
    this._castling[z] & E.KSIDE_CASTLE && (i += "K"), this._castling[z] & E.QSIDE_CASTLE && (i += "Q"), this._castling[Y] & E.KSIDE_CASTLE && (i += "k"), this._castling[Y] & E.QSIDE_CASTLE && (i += "q"), i = i || "-";
    let s = "-";
    if (this._epSquare !== F)
      if (e)
        s = K(this._epSquare);
      else {
        const o = this._epSquare + (this._turn === z ? 16 : -16), l = [o + 1, o - 1];
        for (const d of l) {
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
    const { color: t, type: n } = this._board[e], i = {
      w: 0,
      b: 1
    }[t], s = {
      p: 0,
      n: 1,
      b: 2,
      r: 3,
      q: 4,
      k: 5
    }[n];
    return Qn[i][s][e];
  }
  _epKey() {
    return this._epSquare === F ? 0n : Gn[this._epSquare & 7];
  }
  _castlingKey() {
    const e = this._castling.w >> 5 | this._castling.b >> 3;
    return Yn[e];
  }
  _computeHash() {
    let e = 0n;
    for (let t = S.a8; t <= S.h1; t++) {
      if (t & 136) {
        t += 7;
        continue;
      }
      this._board[t] && (e ^= this._pieceKey(t));
    }
    return e ^= this._epKey(), e ^= this._castlingKey(), this._turn === "b" && (e ^= mt), e;
  }
  /*
   * Called when the initial board setup is changed with put() or remove().
   * modifies the SetUp and FEN properties of the header object. If the FEN
   * is equal to the default position, the SetUp and FEN are deleted the setup
   * is only updated if history.length is zero, ie moves haven't been made.
   */
  _updateSetup(e) {
    this._history.length > 0 || (e !== vt ? (this._header.SetUp = "1", this._header.FEN = e) : (this._header.SetUp = null, this._header.FEN = null));
  }
  reset() {
    this.load(vt);
  }
  get(e) {
    return this._board[S[e]];
  }
  findPiece(e) {
    const t = [];
    for (let n = S.a8; n <= S.h1; n++) {
      if (n & 136) {
        n += 7;
        continue;
      }
      !this._board[n] || this._board[n]?.color !== e.color || this._board[n].color === e.color && this._board[n].type === e.type && t.push(K(n));
    }
    return t;
  }
  put({ type: e, color: t }, n) {
    return this._put({ type: e, color: t }, n) ? (this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), !0) : !1;
  }
  _set(e, t) {
    this._hash ^= this._pieceKey(e), this._board[e] = t, this._hash ^= this._pieceKey(e);
  }
  _put({ type: e, color: t }, n) {
    if (ri.indexOf(e.toLowerCase()) === -1 || !(n in S))
      return !1;
    const i = S[n];
    if (e == L && !(this._kings[t] == F || this._kings[t] == i))
      return !1;
    const s = this._board[i];
    return s && s.type === L && (this._kings[s.color] = F), this._set(i, { type: e, color: t }), e === L && (this._kings[t] = i), !0;
  }
  _clear(e) {
    this._hash ^= this._pieceKey(e), delete this._board[e];
  }
  remove(e) {
    const t = this.get(e);
    return this._clear(S[e]), t && t.type === L && (this._kings[t.color] = F), this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), t;
  }
  _updateCastlingRights() {
    this._hash ^= this._castlingKey();
    const e = this._board[S.e1]?.type === L && this._board[S.e1]?.color === z, t = this._board[S.e8]?.type === L && this._board[S.e8]?.color === Y;
    (!e || this._board[S.a1]?.type !== je || this._board[S.a1]?.color !== z) && (this._castling.w &= -65), (!e || this._board[S.h1]?.type !== je || this._board[S.h1]?.color !== z) && (this._castling.w &= -33), (!t || this._board[S.a8]?.type !== je || this._board[S.a8]?.color !== Y) && (this._castling.b &= -65), (!t || this._board[S.h8]?.type !== je || this._board[S.h8]?.color !== Y) && (this._castling.b &= -33), this._hash ^= this._castlingKey();
  }
  _updateEnPassantSquare() {
    if (this._epSquare === F)
      return;
    const e = this._epSquare + (this._turn === z ? -16 : 16), t = this._epSquare + (this._turn === z ? 16 : -16), n = [t + 1, t - 1];
    if (this._board[e] !== null || this._board[this._epSquare] !== null || this._board[t]?.color !== Oe(this._turn) || this._board[t]?.type !== B) {
      this._hash ^= this._epKey(), this._epSquare = F;
      return;
    }
    const i = (s) => !(s & 136) && this._board[s]?.color === this._turn && this._board[s]?.type === B;
    n.some(i) || (this._hash ^= this._epKey(), this._epSquare = F);
  }
  _attacked(e, t, n) {
    const i = [];
    for (let s = S.a8; s <= S.h1; s++) {
      if (s & 136) {
        s += 7;
        continue;
      }
      if (this._board[s] === void 0 || this._board[s].color !== e)
        continue;
      const o = this._board[s], l = s - t;
      if (l === 0)
        continue;
      const d = l + 119;
      if (Jn[d] & ti[o.type]) {
        if (o.type === B) {
          if (l > 0 && o.color === z || l <= 0 && o.color === Y)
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
        const g = ei[d];
        let _ = s + g, I = !1;
        for (; _ !== t; ) {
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
  attackers(e, t) {
    return t ? this._attacked(t, S[e], !0) : this._attacked(this._turn, S[e], !0);
  }
  _isKingAttacked(e) {
    const t = this._kings[e];
    return t === -1 ? !1 : this._attacked(Oe(e), t);
  }
  hash() {
    return this._hash.toString(16);
  }
  isAttacked(e, t) {
    return this._attacked(t, S[e]);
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
    }, t = [];
    let n = 0, i = 0;
    for (let s = S.a8; s <= S.h1; s++) {
      if (i = (i + 1) % 2, s & 136) {
        s += 7;
        continue;
      }
      const o = this._board[s];
      o && (e[o.type] = o.type in e ? e[o.type] + 1 : 1, o.type === rt && t.push(i), n++);
    }
    if (n === 2)
      return !0;
    if (
      // k vs. kn .... or .... k vs. kb
      n === 3 && (e[rt] === 1 || e[Pt] === 1)
    )
      return !0;
    if (n === e[rt] + 2) {
      let s = 0;
      const o = t.length;
      for (let l = 0; l < o; l++)
        s += t[l];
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
  moves({ verbose: e = !1, square: t = void 0, piece: n = void 0 } = {}) {
    const i = this._moves({ square: t, piece: n });
    return e ? i.map((s) => new Ye(this, s)) : i.map((s) => this._moveToSan(s, i));
  }
  _moves({ legal: e = !0, piece: t = void 0, square: n = void 0 } = {}) {
    const i = n ? n.toLowerCase() : void 0, s = t?.toLowerCase(), o = [], l = this._turn, d = Oe(l);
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
      const { type: x } = this._board[b];
      let v;
      if (x === B) {
        if (s && s !== x)
          continue;
        v = b + bt[l][0], this._board[v] || (ue(o, l, b, v, B), v = b + bt[l][1], ai[l] === ke(b) && !this._board[v] && ue(o, l, b, v, B, void 0, E.BIG_PAWN));
        for (let O = 2; O < 4; O++)
          v = b + bt[l][O], !(v & 136) && (this._board[v]?.color === d ? ue(o, l, b, v, B, this._board[v].type, E.CAPTURE) : v === this._epSquare && ue(o, l, b, v, B, B, E.EP_CAPTURE));
      } else {
        if (s && s !== x)
          continue;
        for (let O = 0, M = ur[x].length; O < M; O++) {
          const W = ur[x][O];
          for (v = b; v += W, !(v & 136); ) {
            if (!this._board[v])
              ue(o, l, b, v, x);
            else {
              if (this._board[v].color === l)
                break;
              ue(o, l, b, v, x, this._board[v].type, E.CAPTURE);
              break;
            }
            if (x === Pt || x === L)
              break;
          }
        }
      }
    }
    if ((s === void 0 || s === L) && (!I || _ === this._kings[l])) {
      if (this._castling[l] & E.KSIDE_CASTLE) {
        const b = this._kings[l], x = b + 2;
        !this._board[b + 1] && !this._board[x] && !this._attacked(d, this._kings[l]) && !this._attacked(d, b + 1) && !this._attacked(d, x) && ue(o, l, this._kings[l], x, L, void 0, E.KSIDE_CASTLE);
      }
      if (this._castling[l] & E.QSIDE_CASTLE) {
        const b = this._kings[l], x = b - 2;
        !this._board[b - 1] && !this._board[b - 2] && !this._board[b - 3] && !this._attacked(d, this._kings[l]) && !this._attacked(d, b - 1) && !this._attacked(d, x) && ue(o, l, this._kings[l], x, L, void 0, E.QSIDE_CASTLE);
      }
    }
    if (!e || this._kings[l] === -1)
      return o;
    const p = [];
    for (let b = 0, x = o.length; b < x; b++)
      this._makeMove(o[b]), this._isKingAttacked(l) || p.push(o[b]), this._undoMove();
    return p;
  }
  move(e, { strict: t = !1 } = {}) {
    let n = null;
    if (typeof e == "string")
      n = this._moveFromSan(e, t);
    else if (e === null)
      n = this._moveFromSan(kt, t);
    else if (typeof e == "object") {
      const s = this._moves();
      for (let o = 0, l = s.length; o < l; o++)
        if (e.from === K(s[o].from) && e.to === K(s[o].to) && (!("promotion" in s[o]) || e.promotion === s[o].promotion)) {
          n = s[o];
          break;
        }
    }
    if (!n)
      throw typeof e == "string" ? new Error(`Invalid move: ${e}`) : new Error(`Invalid move: ${JSON.stringify(e)}`);
    if (this.isCheck() && n.flags & E.NULL_MOVE)
      throw new Error("Null move not allowed when in check");
    const i = new Ye(this, n);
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
  _movePiece(e, t) {
    this._hash ^= this._pieceKey(e), this._board[t] = this._board[e], delete this._board[e], this._hash ^= this._pieceKey(t);
  }
  _makeMove(e) {
    const t = this._turn, n = Oe(t);
    if (this._push(e), e.flags & E.NULL_MOVE) {
      t === Y && this._moveNumber++, this._halfMoves++, this._turn = n, this._epSquare = F;
      return;
    }
    if (this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), e.captured && (this._hash ^= this._pieceKey(e.to)), this._movePiece(e.from, e.to), e.flags & E.EP_CAPTURE && (this._turn === Y ? this._clear(e.to - 16) : this._clear(e.to + 16)), e.promotion && (this._clear(e.to), this._set(e.to, { type: e.promotion, color: t })), this._board[e.to].type === L) {
      if (this._kings[t] = e.to, e.flags & E.KSIDE_CASTLE) {
        const i = e.to - 1, s = e.to + 1;
        this._movePiece(s, i);
      } else if (e.flags & E.QSIDE_CASTLE) {
        const i = e.to + 1, s = e.to - 2;
        this._movePiece(s, i);
      }
      this._castling[t] = 0;
    }
    if (this._castling[t]) {
      for (let i = 0, s = ce[t].length; i < s; i++)
        if (e.from === ce[t][i].square && this._castling[t] & ce[t][i].flag) {
          this._castling[t] ^= ce[t][i].flag;
          break;
        }
    }
    if (this._castling[n]) {
      for (let i = 0, s = ce[n].length; i < s; i++)
        if (e.to === ce[n][i].square && this._castling[n] & ce[n][i].flag) {
          this._castling[n] ^= ce[n][i].flag;
          break;
        }
    }
    if (this._hash ^= this._castlingKey(), e.flags & E.BIG_PAWN) {
      let i;
      t === Y ? i = e.to - 16 : i = e.to + 16, !(e.to - 1 & 136) && this._board[e.to - 1]?.type === B && this._board[e.to - 1]?.color === n || !(e.to + 1 & 136) && this._board[e.to + 1]?.type === B && this._board[e.to + 1]?.color === n ? (this._epSquare = i, this._hash ^= this._epKey()) : this._epSquare = F;
    } else
      this._epSquare = F;
    e.piece === B ? this._halfMoves = 0 : e.flags & (E.CAPTURE | E.EP_CAPTURE) ? this._halfMoves = 0 : this._halfMoves++, t === Y && this._moveNumber++, this._turn = n, this._hash ^= mt;
  }
  undo() {
    const e = this._hash, t = this._undoMove();
    if (t) {
      const n = new Ye(this, t);
      return this._decPositionCount(e), n;
    }
    return null;
  }
  _undoMove() {
    const e = this._history.pop();
    if (e === void 0)
      return null;
    this._hash ^= this._epKey(), this._hash ^= this._castlingKey();
    const t = e.move;
    this._kings = e.kings, this._turn = e.turn, this._castling = e.castling, this._epSquare = e.epSquare, this._halfMoves = e.halfMoves, this._moveNumber = e.moveNumber, this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), this._hash ^= mt;
    const n = this._turn, i = Oe(n);
    if (t.flags & E.NULL_MOVE)
      return t;
    if (this._movePiece(t.to, t.from), t.piece && (this._clear(t.from), this._set(t.from, { type: t.piece, color: n })), t.captured)
      if (t.flags & E.EP_CAPTURE) {
        let s;
        n === Y ? s = t.to - 16 : s = t.to + 16, this._set(s, { type: B, color: i });
      } else
        this._set(t.to, { type: t.captured, color: i });
    if (t.flags & (E.KSIDE_CASTLE | E.QSIDE_CASTLE)) {
      let s, o;
      t.flags & E.KSIDE_CASTLE ? (s = t.to + 1, o = t.to - 1) : (s = t.to - 2, o = t.to + 1), this._movePiece(o, s);
    }
    return t;
  }
  pgn({ newline: e = `
`, maxWidth: t = 0 } = {}) {
    const n = [];
    let i = !1;
    for (const p in this._header)
      this._header[p] && n.push(`[${p} "${this._header[p]}"]` + e), i = !0;
    i && this._history.length && n.push(e);
    const s = (p) => {
      const b = this._comments[this.fen()];
      if (typeof b < "u") {
        const x = p.length > 0 ? " " : "";
        p = `${p}${x}{${b}}`;
      }
      return p;
    }, o = [];
    for (; this._history.length > 0; )
      o.push(this._undoMove());
    const l = [];
    let d = "";
    for (o.length === 0 && l.push(s("")); o.length > 0; ) {
      d = s(d);
      const p = o.pop();
      if (!p)
        break;
      if (!this._history.length && p.color === "b") {
        const b = `${this._moveNumber}. ...`;
        d = d ? `${d} ${b}` : b;
      } else p.color === "w" && (d.length && l.push(d), d = this._moveNumber + ".");
      d = d + " " + this._moveToSan(p, this._moves({ legal: !0 })), this._makeMove(p);
    }
    if (d.length && l.push(s(d)), l.push(this._header.Result || "*"), t === 0)
      return n.join("") + l.join(" ");
    const g = function() {
      return n.length > 0 && n[n.length - 1] === " " ? (n.pop(), !0) : !1;
    }, _ = function(p, b) {
      for (const x of b.split(" "))
        if (x) {
          if (p + x.length > t) {
            for (; g(); )
              p--;
            n.push(e), p = 0;
          }
          n.push(x), p += x.length, n.push(" "), p++;
        }
      return g() && p--, p;
    };
    let I = 0;
    for (let p = 0; p < l.length; p++) {
      if (I + l[p].length > t && l[p].includes("{")) {
        I = _(I, l[p]);
        continue;
      }
      I + l[p].length > t && p !== 0 ? (n[n.length - 1] === " " && n.pop(), n.push(e), I = 0) : p !== 0 && (n.push(" "), I++), n.push(l[p]), I += l[p].length;
    }
    return n.join("");
  }
  /**
   * @deprecated Use `setHeader` and `getHeaders` instead. This method will return null header tags (which is not what you want)
   */
  header(...e) {
    for (let t = 0; t < e.length; t += 2)
      typeof e[t] == "string" && typeof e[t + 1] == "string" && (this._header[e[t]] = e[t + 1]);
    return this._header;
  }
  // TODO: value validation per spec
  setHeader(e, t) {
    return this._header[e] = t ?? qt[e] ?? null, this.getHeaders();
  }
  removeHeader(e) {
    return e in this._header ? (this._header[e] = qt[e] || null, !0) : !1;
  }
  // return only non-null headers (omit placemarker nulls)
  getHeaders() {
    const e = {};
    for (const [t, n] of Object.entries(this._header))
      n !== null && (e[t] = n);
    return e;
  }
  loadPgn(e, { strict: t = !1, newlineChar: n = `\r?
` } = {}) {
    n !== `\r?
` && (e = e.replace(new RegExp(n, "g"), `
`));
    const i = Hn(e);
    this.reset();
    const s = i.headers;
    let o = "";
    for (const g in s)
      g.toLowerCase() === "fen" && (o = s[g]), this.header(g, s[g]);
    if (!t)
      o && this.load(o, { preserveHeaders: !0 });
    else if (s.SetUp === "1") {
      if (!("FEN" in s))
        throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
      this.load(s.FEN, { preserveHeaders: !0 });
    }
    let l = i.root;
    for (; l; ) {
      if (l.move) {
        const g = this._moveFromSan(l.move, t);
        if (g == null)
          throw new Error(`Invalid move in PGN: ${l.move}`);
        this._makeMove(g), this._incPositionCount();
      }
      l.comment !== void 0 && (this._comments[this.fen()] = l.comment), l = l.variations[0];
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
  _moveToSan(e, t) {
    let n = "";
    if (e.flags & E.KSIDE_CASTLE)
      n = "O-O";
    else if (e.flags & E.QSIDE_CASTLE)
      n = "O-O-O";
    else {
      if (e.flags & E.NULL_MOVE)
        return kt;
      if (e.piece !== B) {
        const i = ci(e, t);
        n += e.piece.toUpperCase() + i;
      }
      e.flags & (E.CAPTURE | E.EP_CAPTURE) && (e.piece === B && (n += K(e.from)[0]), n += "x"), n += K(e.to), e.promotion && (n += "=" + e.promotion.toUpperCase());
    }
    return this._makeMove(e), this.isCheck() && (this.isCheckmate() ? n += "#" : n += "+"), this._undoMove(), n;
  }
  // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
  _moveFromSan(e, t = !1) {
    let n = wt(e);
    if (t || (n === "0-0" ? n = "O-O" : n === "0-0-0" && (n = "O-O-O")), n == kt)
      return {
        color: this._turn,
        from: 0,
        to: 0,
        piece: "k",
        flags: E.NULL_MOVE
      };
    let i = hr(n), s = this._moves({ legal: !0, piece: i });
    for (let p = 0, b = s.length; p < b; p++)
      if (n === wt(this._moveToSan(s[p], s)))
        return s[p];
    if (t)
      return null;
    let o, l, d, g, _, I = !1;
    if (l = n.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/), l ? (o = l[1], d = l[2], g = l[3], _ = l[4], d.length == 1 && (I = !0)) : (l = n.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/), l && (o = l[1], d = l[2], g = l[3], _ = l[4], d.length == 1 && (I = !0))), i = hr(n), s = this._moves({
      legal: !0,
      piece: o || i
    }), !g)
      return null;
    for (let p = 0, b = s.length; p < b; p++)
      if (d) {
        if ((!o || o.toLowerCase() == s[p].piece) && S[d] == s[p].from && S[g] == s[p].to && (!_ || _.toLowerCase() == s[p].promotion))
          return s[p];
        if (I) {
          const x = K(s[p].from);
          if ((!o || o.toLowerCase() == s[p].piece) && S[g] == s[p].to && (d == x[0] || d == x[1]) && (!_ || _.toLowerCase() == s[p].promotion))
            return s[p];
        }
      } else if (n === wt(this._moveToSan(s[p], s)).replace("x", ""))
        return s[p];
    return null;
  }
  ascii() {
    let e = `   +------------------------+
`;
    for (let t = S.a8; t <= S.h1; t++) {
      if (Ke(t) === 0 && (e += " " + "87654321"[ke(t)] + " |"), this._board[t]) {
        const n = this._board[t].type, s = this._board[t].color === z ? n.toUpperCase() : n.toLowerCase();
        e += " " + s + " ";
      } else
        e += " . ";
      t + 1 & 136 && (e += `|
`, t += 8);
    }
    return e += `   +------------------------+
`, e += "     a  b  c  d  e  f  g  h", e;
  }
  perft(e) {
    const t = this._moves({ legal: !1 });
    let n = 0;
    const i = this._turn;
    for (let s = 0, o = t.length; s < o; s++)
      this._makeMove(t[s]), this._isKingAttacked(i) || (e - 1 > 0 ? n += this.perft(e - 1) : n++), this._undoMove();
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
    let t = [];
    for (let n = S.a8; n <= S.h1; n++)
      this._board[n] == null ? t.push(null) : t.push({
        square: K(n),
        type: this._board[n].type,
        color: this._board[n].color
      }), n + 1 & 136 && (e.push(t), t = [], n += 8);
    return e;
  }
  squareColor(e) {
    if (e in S) {
      const t = S[e];
      return (ke(t) + Ke(t)) % 2 === 0 ? "light" : "dark";
    }
    return null;
  }
  history({ verbose: e = !1 } = {}) {
    const t = [], n = [];
    for (; this._history.length > 0; )
      t.push(this._undoMove());
    for (; ; ) {
      const i = t.pop();
      if (!i)
        break;
      e ? n.push(new Ye(this, i)) : n.push(this._moveToSan(i, this._moves())), this._makeMove(i);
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
    const t = this._positionCount.get(e) ?? 0;
    t === 1 ? this._positionCount.delete(e) : this._positionCount.set(e, t - 1);
  }
  _pruneComments() {
    const e = [], t = {}, n = (i) => {
      i in this._comments && (t[i] = this._comments[i]);
    };
    for (; this._history.length > 0; )
      e.push(this._undoMove());
    for (n(this.fen()); ; ) {
      const i = e.pop();
      if (!i)
        break;
      this._makeMove(i), n(this.fen());
    }
    this._comments = t;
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
      const t = this._comments[e];
      return delete this._comments[e], { fen: e, comment: t };
    });
  }
  setCastlingRights(e, t) {
    for (const i of [L, he])
      t[i] !== void 0 && (t[i] ? this._castling[e] |= Ze[i] : this._castling[e] &= ~Ze[i]);
    this._updateCastlingRights();
    const n = this.getCastlingRights(e);
    return (t[L] === void 0 || t[L] === n[L]) && (t[he] === void 0 || t[he] === n[he]);
  }
  getCastlingRights(e) {
    return {
      [L]: (this._castling[e] & Ze[L]) !== 0,
      [he]: (this._castling[e] & Ze[he]) !== 0
    };
  }
  moveNumber() {
    return this._moveNumber;
  }
}
const dr = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ae extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const fi = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(r) {
  throw new ae(r);
}
function G(r) {
  let e = 0;
  for (const t of r) {
    const n = t.codePointAt(0);
    n >= 55296 && n <= 57343 && c("Invalid_request"), e += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return e;
}
function q(r) {
  let e = 0, t = 0;
  const n = /* @__PURE__ */ new Set();
  function i(o) {
    const l = G(o);
    return t += l, (l > 32768 || t > 65536) && c("Resource_limit"), o;
  }
  function s(o, l) {
    if ((++e > 4096 || l > 16 || (t += 16) > 65536) && c("Resource_limit"), o === null) return null;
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
          const x = _[String(b)];
          return (!x || !("value" in x)) && c("Invalid_request"), s(x.value, l + 1);
        });
      const I = /* @__PURE__ */ Object.create(null);
      for (const p of Object.keys(_)) {
        const b = _[p];
        "value" in b || c("Invalid_request"), b.value !== void 0 && (I[i(p)] = s(b.value, l + 1));
      }
      return I;
    } finally {
      n.delete(o);
    }
  }
  return s(r, 0);
}
function C(r) {
  if (typeof r == "number")
    return (!Number.isInteger(r) || r <= 0 || r > 2147483647) && c("Invalid_request"), r;
  if (typeof r == "string")
    return q(r), r.length || c("Invalid_request"), r;
  const e = q(r);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && c("Invalid_request"), { uuid: e.uuid };
}
function gr(r) {
  if (r === void 0) return !1;
  const e = q(r);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((t) => t !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && c("Invalid_request"), e.includeChildren === !0;
}
function hi(r) {
  typeof r != "string" && c("Invalid_request"), q(r);
  const e = r.startsWith(":") ? r.slice(1) : r;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || c("Invalid_request"), e;
}
function Z(r) {
  return new Proxy(Object.freeze(r), {
    get(e, t, n) {
      if (t !== "then")
        return typeof t == "string" && !Object.prototype.hasOwnProperty.call(e, t) && c("Unsupported"), Reflect.get(e, t, n);
    }
  });
}
function Sr(r) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), r));
}
function At(r) {
  const e = q(r === void 0 ? {} : r);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [t, n] of Object.entries(e))
    ["properties", "schema"].includes(t) && c("Unsupported"), t === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(t) || typeof n != "boolean") && c("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && c("Invalid_request"), e;
}
function Be(r, e = !1) {
  const t = q(r);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const n = Object.entries(t);
  n.length > 32 && c("Resource_limit");
  for (const [i, s] of n)
    Re(i), s === null ? e || c("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && c("Unsupported");
  return Object.fromEntries(n);
}
function di(r) {
  const e = q(r);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [t, n] of Object.entries(e))
    (t === "uuid" || t === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(t) || typeof n != "boolean") && c("Invalid_request"), t === "keepUUID" && n && c("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function gi(r) {
  const e = q(r);
  let t = 0, n = 0;
  const i = (s) => {
    ++t > 32 && c("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
    for (const l of Object.keys(s))
      (l === "uuid" || l === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(l) || c("Invalid_request");
    typeof s.content != "string" && c("Invalid_request");
    const o = Be(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(o).length, n > 32 && c("Resource_limit"), "children" in s && !Array.isArray(s.children) && c("Invalid_request"), {
      content: fe(s.content),
      properties: o,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(i);
}
function pr(r) {
  const e = q(r);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((t) => t !== "properties")) && c("Invalid_request"), Be("properties" in e ? e.properties : {});
}
function Re(r) {
  return (typeof r != "string" || !r.length || !/^[a-zA-Z0-9_-]+$/.test(r)) && c("Invalid_request"), G(r) > 64 && c("Resource_limit"), r;
}
function fe(r) {
  return typeof r != "string" && c("Invalid_request"), q(r);
}
function pi(r, e, t = !1) {
  if (r === void 0) return;
  const n = q(r);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  for (const [i, s] of Object.entries(n))
    e.includes(i) || c("Invalid_request"), t && typeof s != "boolean" && c("Invalid_request"), (!t || s !== !1) && c("Unsupported");
}
function yi(r) {
  const e = r.grantedCapabilities;
  return Array.isArray(e) || c("Unsupported"), (typeof r.id != "string" || r.runtime !== "quickjs" || e.length > dr.length || e.some((t) => !dr.includes(t)) || new Set(e).size !== e.length) && c("Invalid_request"), Z({
    id: r.id,
    runtime: r.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let Ee = null, Te = null, xt = !1, Ce = !1;
const Pe = /* @__PURE__ */ new Set(), Tt = [], De = [];
let $t = 0;
function Rt(r) {
  return Pe.add(r), Promise.prototype.then.call(
    r,
    () => Pe.delete(r),
    () => Pe.delete(r)
  ), r;
}
class _i extends Promise {
  then(e, t) {
    return Rt(super.then(e, t));
  }
}
function m(r) {
  if (!Ee) return Promise.reject(new ae("Invalid_request"));
  const e = r(Ee).catch((t) => {
    throw typeof t == "string" && fi.has(t) ? new ae(t) : t;
  });
  return Rt(e);
}
function mi(r) {
  return r !== void 0 && typeof r != "function" ? Promise.reject(new ae("Unsupported")) : xt ? r === void 0 ? Promise.resolve() : Promise.reject(new ae("Unsupported")) : new _i(
    (e, t) => Tt.push({ callback: r, resolve: e, reject: t })
  );
}
const vi = 32, bi = 8192, ki = 2048;
let Ie = 0;
function wi(r) {
  if (r instanceof Error) {
    const e = Object.getOwnPropertyDescriptor(r, "message");
    return !e || !("value" in e) || typeof e.value != "string" ? "Error" : e.value;
  }
  if (typeof r == "string") return r;
  try {
    return JSON.stringify(q(r));
  } catch (e) {
    if (e instanceof ae) return `<${e.code}>`;
    throw e;
  }
}
function Ai(r, e) {
  let t = 0, n = "";
  for (const i of r) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const o = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (t + o > e) break;
    n += i, t += o;
  }
  return n;
}
function ve(r, e) {
  if (De.length >= vi) {
    Ie++;
    return;
  }
  const t = Ai(
    e.map(wi).join(" "),
    ki
  ), n = G(t);
  if ($t + n > bi) {
    Ie++;
    return;
  }
  $t += n, De.push({ level: r, text: t });
}
function yr(r, ...e) {
  (typeof r != "string" || !r.length) && c("Invalid_request");
  const t = q({ query: r, inputs: e });
  return m(
    (n) => n.datascriptQuery(t.query, t.inputs)
  );
}
function Ii(r) {
  const e = q(r);
  (!e || typeof e.text != "string" || !e.text.length) && c("Invalid_request");
  for (const t of Object.keys(e)) t !== "text" && c("Unsupported");
  return m((t) => t.querySimple(e));
}
const Mt = /* @__PURE__ */ new Map(), ot = /* @__PURE__ */ new Map(), nt = /* @__PURE__ */ new Map();
function Si(r) {
  let e = "";
  for (const t of r) e += `${t.length}:${t}`;
  return e;
}
function Ei(r) {
  return m(
    (e) => e.allocateCallback(
      (t, n) => ze(t, async () => (await r(n ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && c("Invalid_request"), e.slot));
}
function Ci(r, e, t) {
  const n = Si(r);
  t.set(n, e);
  let i = ot.get(n);
  return i || (i = Ei((s) => {
    const o = Mt.get(n);
    if (o) return o(s);
  }), ot.set(n, i)), i;
}
function Er(r) {
  Mt.delete(r);
  const e = ot.get(r);
  return e ? (ot.delete(r), e) : null;
}
function Cr(r) {
  r.length !== 0 && Promise.all(r).then((e) => m((t) => t.releaseCallbacks(e))).catch(
    (e) => ve("warn", [
      "released callback slots not returned to the host",
      e instanceof Error ? e : String(e)
    ])
  );
}
function Pi(r, e) {
  const t = nt.get(r), n = [];
  for (const i of e.keys())
    if (!t || !t.has(i)) {
      const s = Er(i);
      s && n.push(s);
    }
  Cr(n);
}
function qi(r, e) {
  const t = [];
  for (const n of [...nt.get(r) ?? []])
    if (!e.has(n)) {
      const i = Er(n);
      i && t.push(i);
    }
  for (const [n, i] of e) Mt.set(n, i);
  e.size === 0 ? nt.delete(r) : nt.set(r, new Set(e.keys())), Cr(t);
}
async function it(r, e, t, n) {
  if (e > 64 && c("Resource_limit"), r !== null && typeof r == "object" && Le.has(r))
    return await it(r.value, e, t, n);
  if (typeof r == "function")
    return { slot: await Ci(t, r, n) };
  if (r === null || typeof r == "boolean") return r;
  if (typeof r == "string")
    return G(r) > 65536 && c("Resource_limit"), r;
  if (typeof r == "number")
    return Number.isFinite(r) || c("Invalid_request"), r;
  if (Array.isArray(r)) {
    r.length > 512 && c("Resource_limit");
    const i = [];
    for (let s = 0; s < r.length; s++)
      i.push(await it(r[s], e + 1, [...t, String(s)], n));
    return i;
  }
  if (typeof r == "object") {
    const i = Object.getPrototypeOf(r);
    i !== Object.prototype && i !== null && c("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(r)) {
      G(o) > 128 && c("Resource_limit");
      const l = r[o];
      l !== void 0 && (s[o] = await it(l, e + 1, [...t, o], n));
    }
    return s;
  }
  c("Invalid_request");
}
const Bt = /* @__PURE__ */ new Map();
let Ot = !1, Nt = !1, jt = !1;
function Pr() {
  if (Bt.size !== 0) {
    if (!Ee) {
      jt = !0;
      return;
    }
    Nt = !0, !Ot && (Ot = !0, Rt(Promise.resolve().then(xi)));
  }
}
async function Dt(r, e) {
  const t = /* @__PURE__ */ new Map();
  try {
    const n = await it(await e(), 0, [r], t);
    await m((i) => i.setUiTree(r, n)), qi(r, t);
  } catch (n) {
    throw Pi(r, t), n;
  }
}
async function xi() {
  for (; Nt; ) {
    Nt = !1;
    for (const [r, e] of Bt)
      try {
        await Dt(r, e);
      } catch (t) {
        ve("error", [t instanceof Error ? t : String(t)]);
      }
  }
  Ot = !1;
}
const Le = /* @__PURE__ */ new WeakSet();
function Ti(r) {
  let e = r;
  const t = {
    get value() {
      return e;
    },
    set value(n) {
      Object.is(n, e) || (e = n, Pr());
    }
  };
  return Le.add(t), t;
}
function It(r) {
  return (typeof r != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r)) && c("Invalid_request"), G(r) > 64 && c("Resource_limit"), r;
}
function R(r, e) {
  for (const t of Object.keys(r))
    e.includes(t) || c("Invalid_request");
}
function $(r, e) {
  return Object.freeze({ type: r, ...e });
}
const P = Z({
  text(r) {
    return typeof r == "string" ? $("text", { content: r }) : (R(r, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), $("text", r));
  },
  button(r) {
    return R(r, ["label", "onPress", "variant", "icon", "children"]), typeof r.onPress != "function" && c("Invalid_request"), typeof r.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(r.variant) && c("Invalid_request"), $("button", r);
  },
  input(r) {
    return R(r, ["value", "placeholder", "onChange", "onSubmit"]), typeof r.onChange != "function" && c("Invalid_request"), $("text-input", r);
  },
  checkbox(r) {
    return R(r, ["checked", "label", "onToggle"]), typeof r.onToggle != "function" && c("Invalid_request"), $("checkbox", r);
  },
  link(r) {
    return R(r, ["label", "url"]), $("link", r);
  },
  column(r, e) {
    return Array.isArray(r) ? $("column", { children: r }) : (R(r, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), $("column", { ...r, children: e ?? r.children }));
  },
  row(r, e) {
    return Array.isArray(r) ? $("row", { children: r }) : (R(r, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), r && typeof r == "object" && "flexWrap" in r && typeof r.flexWrap != "boolean" && !Le.has(r.flexWrap) && c("Invalid_request"), $("row", { ...r, children: e ?? r.children }));
  },
  grid(r, e) {
    if (Array.isArray(r)) return $("grid", { columns: 1, children: r });
    R(r, ["columns", "gap", "padding", "children"]);
    const t = r.columns;
    return typeof t != "number" && !(t !== null && typeof t == "object" && Le.has(t)) && c("Invalid_request"), $("grid", { ...r, children: e ?? r.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(r) {
    return R(r, ["diameter", "fill", "stroke", "strokeWidth"]), $("circle", r);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(r) {
    return R(r, ["value", "label", "onChange"]), typeof r.onChange != "function" && c("Invalid_request"), $("slider", r);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(r, e) {
    return Array.isArray(r) ? $("overlay", { children: r }) : (R(r, ["alignment", "children"]), $("overlay", { ...r, children: e ?? r.children }));
  },
  align(r) {
    return R(r, ["alignment", "child"]), $("align", r);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(r) {
    return R(r, ["child", "opacity", "onHover"]), typeof r.onHover != "function" && c("Invalid_request"), $("hoverable", r);
  },
  scroll(r, e) {
    return e !== void 0 && e !== "vertical" && e !== "horizontal" && !(e !== null && typeof e == "object" && Le.has(e)) && c("Invalid_request"), $("scroll", e === void 0 ? { child: r } : { child: r, orientation: e });
  },
  divider() {
    return $("divider", {});
  },
  spacer(r) {
    return $("spacer", r === void 0 ? {} : { size: r });
  },
  progress(r) {
    return $("progress", { value: r });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(r, e) {
    return Array.isArray(r) ? $("canvas", { children: r }) : (R(r, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (r.onViewport !== void 0 && typeof r.onViewport != "function" || r.onPointer !== void 0 && typeof r.onPointer != "function" || r.onWheel !== void 0 && typeof r.onWheel != "function" || r.onMeasure !== void 0 && typeof r.onMeasure != "function" || r.panEnabled !== void 0 && typeof r.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof r.cursor == "string" && r.cursor !== "pencil") && c("Invalid_request"), $("canvas", {
      ...r,
      children: e ?? r.children
    }));
  },
  positioned(r) {
    return R(r, ["key", "x", "y", "measure", "child"]), r.measure !== void 0 && typeof r.measure != "boolean" && c("Invalid_request"), Object.freeze({ type: "node", ...r });
  },
  path(r) {
    return R(
      r,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...r });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(r) {
    return R(r, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), $("image", r);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(r) {
    return R(r, ["kind", "url", "width", "height"]), r.kind !== "audio" && r.kind !== "video" && c("Invalid_request"), $("media", r);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(r) {
    return R(r, ["tex", "display", "color", "fontSize"]), $("math", r);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(r) {
    return Array.isArray(r) ? $("rich-text", { runs: r }) : (R(r, ["runs"]), $("rich-text", r));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(r) {
    return R(r, ["key", "group", "child"]), $("drop-target", r);
  },
  dragSource(r) {
    R(
      r,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const e of [r.onDragStart, r.onDragOver, r.onDrop, r.onDragCancel])
      e !== void 0 && typeof e != "function" && c("Invalid_request");
    return $("drag-source", r);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(r) {
    return R(r, ["uuid", "editable"]), $("block", r);
  }
});
function Xe(r, e, t) {
  if (!Ce) return Promise.reject(new ae("Unsupported"));
  typeof t != "function" && c("Invalid_request");
  const n = q(e);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && c("Invalid_request"), r === "shortcut" && typeof n.binding != "string" && c("Invalid_request");
  const i = {
    kind: r,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), m(
    (s) => s.registerChrome(
      q(i),
      (o, l) => ze(o, async () => (await t(l), []))
    )
  );
}
function _r(r) {
  const e = q(r);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const t = e.kind, n = Object.keys(e);
  if (t === "page") {
    const i = e.title, s = e.uuid;
    if (typeof i == "string" && i.length > 0 && n.length === 2)
      return { kind: t, title: i };
    if (typeof s == "string" && n.length === 2) return { kind: t, uuid: s };
    c("Invalid_request");
  }
  if (t === "block") {
    const i = e.uuid;
    if (typeof i == "string" && n.length === 2) return { kind: t, uuid: i };
    c("Invalid_request");
  }
  if (t === "journal") {
    const i = e.date;
    if (typeof i == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: t, date: i };
    c("Invalid_request");
  }
  c("Invalid_request");
}
const Me = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, mr = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function de(r, e) {
  return typeof e != "function" && c("Invalid_request"), Me[r].push(e), mr[r] ? Promise.resolve() : m(
    (t) => t.subscribeEvent(
      r,
      (n, i) => ze(n, async () => {
        const s = q(i);
        for (const o of Me[r]) await o(s);
        return [];
      })
    )
  ).then(
    () => {
      mr[r] = !0;
    },
    (t) => {
      const n = Me[r].indexOf(e);
      throw n >= 0 && Me[r].splice(n, 1), t;
    }
  );
}
const $i = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Oi = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function vr(r) {
  const e = q(r);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const t = e;
  for (const l of Object.keys(t))
    ["url", "method", "headers", "body"].includes(l) || c("Invalid_request");
  const n = typeof t.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(t.url)?.[1] : void 0;
  (typeof t.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && c("Invalid_request"), G(t.url) > 2048 && c("Resource_limit");
  const i = t.method === void 0 ? "GET" : String(t.method).toUpperCase();
  $i.includes(i) || c("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (t.headers !== void 0) {
    (!t.headers || typeof t.headers != "object" || Array.isArray(t.headers)) && c("Invalid_request");
    const l = Object.entries(t.headers);
    l.length > 32 && c("Resource_limit");
    const d = /* @__PURE__ */ new Set();
    for (const [g, _] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(g) || G(g) > 64 || typeof _ != "string" || /[\u0000-\u001f\u007f]/.test(_)) && c("Invalid_request"), G(_) > 2048 && c("Resource_limit");
      const I = g.toLowerCase();
      (Oi.has(I) || d.has(I)) && c("Invalid_request"), d.add(I), s[g] = _;
    }
  }
  t.body !== void 0 && (typeof t.body != "string" && c("Invalid_request"), G(t.body) > 24 * 1024 && c("Resource_limit"));
  const o = { url: t.url, method: i, headers: s };
  return typeof t.body == "string" && (o.body = t.body), q(o);
}
function Ni(r) {
  const e = q(r);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const t = e;
  return (typeof t.status != "number" || !Number.isInteger(t.status) || !t.headers || typeof t.headers != "object" || Array.isArray(t.headers) || typeof t.body != "string") && c("Invalid_request"), Z({
    status: t.status,
    headers: Sr(t.headers),
    body: t.body
  });
}
const Ue = /* @__PURE__ */ new Map();
let Ne = null;
function ji(r) {
  if (r === void 0) return {};
  (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
  const e = r, t = {};
  for (const n of Object.keys(e)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || c("Invalid_request");
    const i = e[n];
    typeof i != "function" && c("Invalid_request"), n === "onResponse" ? t.onResponse = i : n === "onChunk" ? t.onChunk = i : n === "onDone" ? t.onDone = i : t.onError = i;
  }
  return t;
}
async function Ri(r) {
  const e = r.streamId;
  if (typeof e != "number" || !Number.isInteger(e)) return;
  const t = Ue.get(e);
  if (!t) return;
  const n = r.type;
  n === "response" && t.onResponse ? await t.onResponse({
    status: typeof r.status == "number" ? r.status : 0,
    headers: Sr(
      r.headers || {}
    )
  }) : n === "chunk" && t.onChunk ? await t.onChunk(typeof r.chunk == "string" ? r.chunk : "") : n === "done" ? (Ue.delete(e), t.onDone && await t.onDone({ truncated: r.truncated === !0 })) : n === "error" && (Ue.delete(e), t.onError && await t.onError({
    error: typeof r.error == "string" ? r.error : "network request failed"
  }));
}
function Mi() {
  if (!Ne) {
    const r = de(
      "network",
      (e) => Ri(e)
    );
    Ne = r, r.catch(() => {
      Ne === r && (Ne = null);
    });
  }
  return Ne;
}
function Bi(r, e) {
  const t = q(e), n = ["key", "title", "width", "height", "chrome"];
  (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((s) => !n.includes(s)) || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length || t.width !== void 0 && (typeof t.width != "number" || t.width <= 0 || t.width > 1) || t.height !== void 0 && (typeof t.height != "number" || t.height <= 0 || t.height > 1) || t.chrome !== void 0 && t.chrome !== "framed" && t.chrome !== "frameless") && c("Invalid_request"), (G(t.key) > 64 || G(t.title) > 128) && c("Resource_limit");
  const i = { key: t.key, title: t.title, kind: r };
  return typeof t.width == "number" && (i.width = t.width), typeof t.height == "number" && (i.height = t.height), typeof t.chrome == "string" && (i.chrome = t.chrome), i;
}
async function St(r, e, t) {
  t !== void 0 && typeof t != "function" && c("Invalid_request");
  const n = Bi(r, e), i = n.key;
  await m((s) => s.registerSurface(n)), t !== void 0 && (await Dt(i, t), Bt.set(i, t));
}
function D(r, ...e) {
  const t = q([r, ...e]);
  return m((n) => n.graphSchema(t));
}
const Je = /* @__PURE__ */ new Set();
function br(r) {
  typeof r != "function" && c("Invalid_request"), (!Te?.grantedCapabilities.includes("graph_read") || !Te.grantedCapabilities.includes("db_query")) && c("Permission_denied"), Me.db.length || de("db", async (t) => {
    for (const n of [...Je])
      Je.has(n) && await n(t);
  });
  const e = (t) => r(t);
  return Je.add(e), () => {
    Je.delete(e);
  };
}
const Q = Z({
  ready: mi,
  get baseInfo() {
    return Te || c("Invalid_request"), Te;
  },
  Editor: Z({
    getAllTags: () => D("getAllTags"),
    getAllProperties: () => D("getAllProperties"),
    getTagsByName: (r) => D("getTagsByName", r),
    getTag: (r) => D("getTag", C(r)),
    getTagObjects: (r) => D("getTagObjects", C(r)),
    getProperty: (r) => D("getProperty", r),
    async createTag(r, e = {}) {
      const { tagProperties: t, ...n } = e;
      if (t === void 0)
        return D("createTag", r, n);
      const i = q(t);
      Array.isArray(i) || c("Invalid_request"), i.length > 32 && c("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Re(s.name);
      return D("createTagWithProperties", r, n, i);
    },
    upsertProperty(r, e = {}, t = {}) {
      return D("upsertProperty", r, e, t);
    },
    removeProperty: (r) => D("removeProperty", r),
    addBlockTag(r, e) {
      return D("addBlockTag", C(r), C(e));
    },
    removeBlockTag(r, e) {
      return D("removeBlockTag", C(r), C(e));
    },
    addTagProperty(r, e) {
      return D("addTagProperty", C(r), C(e));
    },
    removeTagProperty(r, e) {
      return D("removeTagProperty", C(r), C(e));
    },
    addTagExtends(r, e) {
      return D("addTagExtends", C(r), C(e));
    },
    removeTagExtends(r, e) {
      return D("removeTagExtends", C(r), C(e));
    },
    setPropertyNodeTags(r, e) {
      return D("setPropertyNodeTags", C(r), e);
    },
    addPropertyValueChoices(r, e) {
      return D("addPropertyValueChoices", C(r), e.map(C));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(r) {
      return de("macro-render", r);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(r) {
      (r === null || typeof r != "object") && c("Invalid_request");
      const e = { enabled: r.enabled !== !1 };
      typeof r.width == "number" && (e.width = r.width), typeof r.color == "string" && (e.color = r.color), await m((t) => t.setBulletThreading(e));
    },
    insertBatchBlock(r, e, t = {}) {
      const n = C(r), i = gi(e), s = di(t);
      return m((o) => o.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(r, e, t = {}) {
      const n = C(r), i = fe(e), s = pr(t);
      return m(
        (o) => o.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(r, e, t = {}) {
      const n = C(r), i = fe(e), s = pr(t);
      return m(
        (o) => o.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(r, e) {
      const t = C(r), n = Be(e, !0);
      return m((i) => i.patchBlockProperties(t, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(r, e) {
      const t = C(r), n = Be(e);
      return m((i) => i.patchBlockProperties(t, n)).then(
        () => {
        }
      );
    },
    createBlock(r, e, t = {}) {
      const n = C(r), i = fe(e), s = q(t);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      const { properties: o = {}, ...l } = s, d = Be(o), g = At(l);
      return m(
        (_) => _.createBlockWithProperties(n, i, g, d)
      );
    },
    getCurrentPageBlocksTree() {
      return m((r) => r.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return m((r) => r.getSelectedBlocks());
    },
    getBlockProperty(r, e) {
      const t = C(r), n = hi(e);
      return m((i) => i.getBlockProperty(t, n));
    },
    getPageProperties(r) {
      const e = C(r);
      return m((t) => t.getPageProperties(e));
    },
    getTodayPage() {
      return m((r) => r.getTodayPage());
    },
    getAllPages(...r) {
      return r.length !== 0 && c("Unsupported"), m((e) => e.getAllPages());
    },
    getPageBlocksTree(r) {
      const e = C(r);
      return m((t) => t.getPageBlocksTree(e));
    },
    getBlockChildren(r) {
      const e = C(r);
      return m((t) => t.getBlockChildren(e));
    },
    removeBlock(r) {
      const e = C(r);
      return m((t) => t.removeBlock(e));
    },
    moveBlock(r, e, t = {}) {
      const n = C(r), i = C(e), s = q(t);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([o, l]) => !["before", "children"].includes(o) || typeof l != "boolean"
      ) || s.before && s.children) && c("Invalid_request"), m((o) => o.moveBlock(n, i, s));
    },
    createPage(r, e, t = {}) {
      const n = fe(r), i = q(t);
      if (n.trim() || c("Invalid_request"), e !== void 0) {
        const s = q(e);
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Object.keys(s).length && c("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
      for (const [s, o] of Object.entries(i))
        s === "customUUID" ? (typeof o != "string" && c("Invalid_request"), At({ customUUID: o })) : s === "redirect" ? o !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(s) ? c("Unsupported") : c("Invalid_request");
      return m((s) => s.createPage(n, i));
    },
    renamePage(r, e) {
      const t = C(r), n = fe(e);
      return n.trim() || c("Invalid_request"), m((i) => i.renamePage(t, n));
    },
    deletePage(r) {
      const e = C(r);
      return m((t) => t.deletePage(e));
    },
    getPreviousSiblingBlock(r) {
      const e = C(r);
      return m((t) => t.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(r) {
      const e = C(r);
      return m((t) => t.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await m((r) => r.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await m((r) => r.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => m((r) => r.getCurrentBlock()),
    getCurrentPage: () => m((r) => r.getCurrentPage()),
    getBlock(r, e) {
      const t = gr(e), n = C(r);
      return m(
        (i) => t ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(r, e) {
      gr(e) && c("Unsupported");
      const t = C(r);
      return m((n) => n.getPage(t));
    },
    getBlockProperties(r) {
      const e = C(r);
      return m((t) => t.getBlockProperties(e));
    },
    insertBlock(r, e, t) {
      const n = C(r), i = fe(e), s = At(t);
      return m((o) => o.insertBlock(n, i, s));
    },
    updateBlock(r, e, t = {}) {
      const n = C(r), i = fe(e), s = q(t);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const l of Object.keys(s))
        l === "schema" && c("Unsupported"), l !== "properties" && c("Invalid_request");
      const o = "properties" in s ? s.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && c("Invalid_request"), Object.keys(o).length > 32 && c("Resource_limit");
      for (const [l, d] of Object.entries(o))
        Re(l), d !== null && !["string", "number", "boolean"].includes(typeof d) && c("Unsupported");
      return m(
        (l) => l.updateBlock(
          n,
          i,
          o
        )
      );
    },
    upsertBlockProperty(r, e, t, n) {
      const i = C(r), s = Re(e), o = q(t);
      if (o === null && c("Invalid_request"), Array.isArray(o) || n?.reset || n?.entityId) {
        const l = q(n ?? {});
        for (const [d, g] of Object.entries(l))
          (!["reset", "entityId"].includes(d) || typeof g != "boolean") && c("Invalid_request");
        return D(
          "assignProperty",
          i,
          s,
          Array.isArray(o) ? o : [o],
          l.reset ?? !1,
          l.entityId ?? !1
        );
      }
      return typeof o != "string" && typeof o != "number" && typeof o != "boolean" && c("Unsupported"), pi(n, ["reset", "entityId"], !0), m((l) => l.upsertBlockProperty(i, s, o));
    },
    removeBlockProperty(r, e) {
      const t = C(r), n = Re(e);
      return m((i) => i.removeBlockProperty(t, n));
    },
    getPageLinkedReferences(r) {
      const e = C(r);
      return m((t) => t.getPageLinkedReferences(e));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(r, e) {
      return Xe("block-context-menu", r, e);
    }
  }),
  DB: Z({
    onChanged: br,
    onBlockChanged(r, e) {
      return (typeof r != "string" || !r || typeof e != "function") && c("Invalid_request"), br(({ blocks: t, txData: n, txMeta: i }) => {
        const s = t.find((o) => o.uuid === r);
        if (s) return e(s, n, i);
      });
    },
    q: yr,
    datascriptQuery: yr,
    querySimple: Ii
  }),
  state: Ti,
  ui: P,
  useSettingsSchema(r) {
    if (!Ce) return Promise.reject(new ae("Unsupported"));
    (!Array.isArray(r) || r.length > 64) && c("Invalid_request");
    const e = r.map((t) => {
      const n = q(t);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && c("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && c("Invalid_request"), n;
    });
    return m((t) => t.useSettingsSchema(e));
  },
  Settings: Z({
    async all() {
      const r = await m((e) => e.getSettings());
      return (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request"), r;
    },
    async get(r) {
      const e = await m((n) => n.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
      const t = e;
      return Object.prototype.hasOwnProperty.call(t, r) ? t[r] : null;
    },
    set(r, e) {
      (typeof r != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r)) && c("Invalid_request");
      const t = q(e);
      return typeof t != "boolean" && typeof t != "number" && typeof t != "string" && c("Unsupported"), m((n) => n.updateSetting(r, t));
    }
  }),
  Network: Z({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(r) {
      const e = vr(r);
      return Ni(await m((t) => t.networkFetch(e)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(r, e = {}) {
      const t = vr(r), n = ji(e);
      await Mi();
      const i = q(await m((o) => o.networkFetchStream(t)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && c("Invalid_request");
      const s = i.streamId;
      return Ue.set(s, n), Z({
        streamId: s,
        async cancel() {
          Ue.delete(s), await m((o) => o.networkCancelStream(s));
        }
      });
    }
  }),
  UI: Z({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(r) {
      typeof r != "string" && c("Invalid_request"), await m((e) => e.writeClipboardText(r));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(r, e, t) {
      const n = e === void 0 ? "success" : e;
      (typeof r != "string" || !["success", "warning", "error"].includes(n)) && c("Invalid_request");
      const i = await m((o) => o.showToast(r, n)), s = q(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(r, e) {
      return St("panel", r, e);
    },
    async setTree(r, e) {
      const t = It(r);
      await Dt(t, () => e);
    },
    async panel(r, e) {
      return typeof e != "function" && c("Invalid_request"), St("panel", r, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(r, e) {
      return typeof e != "function" && c("Invalid_request"), St("popup", r, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(r, e) {
      (typeof r != "string" || typeof e != "boolean") && c("Invalid_request"), await m((t) => t.setSurfaceVisible(r, e));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(r, e) {
      if (typeof r != "string" && c("Invalid_request"), e !== null) {
        (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
        for (const t of ["x", "y", "width", "height"])
          (typeof e[t] != "number" || !Number.isFinite(e[t])) && c("Invalid_request");
        (e.width < 0 || e.height < 0) && c("Invalid_request");
      }
      await m((t) => t.setSurfaceAnchor(r, e));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(r, e) {
      const t = It(r);
      (typeof e != "string" || e.length === 0 || e.length > 120 || e.indexOf("/") !== -1 || e.indexOf("\\") !== -1) && c("Invalid_request"), await m((n) => n.exportSurfacePng(t, e));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(r, e) {
      const t = It(r);
      (typeof e != "string" || e.length === 0 || e.length > 120 || e.indexOf("/") !== -1 || e.indexOf("\\") !== -1) && c("Invalid_request"), await m((n) => n.exportSurfaceSvg(t, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(r) {
      return de("key", r);
    }
  }),
  App: Z({
    navigate(r) {
      return m((e) => e.navigate(_r(r)));
    },
    openInSidebar(r) {
      return m((e) => e.openInSidebar(_r(r)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return m((r) => r.navigateBack());
    },
    navigateForward() {
      return m((r) => r.navigateForward());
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
    registerToolbarItem(r, e) {
      return Xe("toolbar", r, e);
    },
    registerShortcut(r, e) {
      return Xe("shortcut", r, e);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(r, e) {
      return Xe("command-palette", r, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(r) {
      return de("settings", r);
    },
    onThemeModeChanged(r) {
      return de("theme", r);
    },
    onGraphChanged(r) {
      return de("graph", r);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(r) {
      return de("link-hover", r);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const r = q(await m((e) => e.getHostInfo()));
      return (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request"), r;
    }
  }),
  Commands: Z({
    registerEditorCommand(r, e) {
      if (!Ce) return Promise.reject(new ae("Unsupported"));
      typeof e != "function" && c("Invalid_request");
      const t = q(r);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.label.length || Array.from(t.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && c("Invalid_request"), (G(t.key) > 64 || G(t.label) > 128) && c("Resource_limit");
      const n = { key: t.key, label: t.label };
      return m(
        (i) => i.registerEditorCommand(
          n,
          (s) => ze(s, async () => {
            const o = await e();
            return q(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: Q });
Object.defineProperty(globalThis, "console", {
  value: Z({
    log: (...r) => ve("info", r),
    info: (...r) => ve("info", r),
    warn: (...r) => ve("warn", r),
    error: (...r) => ve("error", r),
    debug: (...r) => ve("debug", r)
  })
});
async function qr() {
  for (; ; ) {
    for (; Pe.size; ) await Promise.allSettled([...Pe]);
    let r = !1;
    for (let e = 0; e < 8; e++)
      if (await Promise.resolve(), Pe.size) {
        r = !0;
        break;
      }
    if (!r) return;
  }
}
async function ze(r, e) {
  Ee && c("Invalid_request"), Ee = r;
  try {
    const t = await e();
    return jt && (jt = !1, Pr()), await qr(), t;
  } finally {
    try {
      for (; De.length; ) {
        const t = De.shift();
        await m((n) => n.log(t.level, t.text));
      }
      if (Ie) {
        const t = Ie;
        Ie = 0, await m(
          (n) => n.log("warn", `${t} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      De.length = 0, $t = 0, Ie = 0, Ee = null;
    }
  }
}
async function as(r) {
  if (Ce && c("Invalid_request"), xt) return [];
  Ce = !0;
  try {
    return await ze(r, async () => {
      Te = yi(await m((t) => t.getPluginInfo())), xt = !0;
      const e = [];
      for (const t of Tt.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const n = t.callback?.(Te);
            return t.resolve(), n;
          }).then(
            () => t.resolve(),
            (n) => {
              throw t.reject(n), n;
            }
          )
        );
      return await Promise.all(e), await qr(), [];
    });
  } catch (e) {
    for (const t of Tt.splice(0))
      t.reject(e);
    throw e;
  } finally {
    Ce = !1;
  }
}
const ct = "abcdefgh", V = 56, ne = 30, xr = V * 8, Se = xr + ne * 2, Di = "#f0d9b5", Li = "#b58863", Ui = "#d8b657", Ki = "#f0a44b", Fi = "#c85656", zi = "#6b4226", kr = "#7dd3fc", Wi = "#151a21f2", Hi = "#2a323d", st = "#e5edf7", Ae = "#91a0b5", Vi = "#f8fafc", Qi = "#101827", T = new ui(), ge = Q.state(0), se = Q.state(null), le = Q.state(null), be = Q.state("white"), oe = Q.state("ai"), ee = Q.state("White to move. Select a piece to see its legal moves."), Tr = Q.state(0), J = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272 }, Gi = {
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
}, Et = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
function $r() {
  return typeof T.isCheckmate == "function" ? T.isCheckmate() : $r();
}
function Or() {
  return typeof T.isStalemate == "function" ? T.isStalemate() : Or();
}
function Nr() {
  return typeof T.isDraw == "function" ? T.isDraw() : Nr();
}
function at() {
  return typeof T.isCheck == "function" ? T.isCheck() : at();
}
function Fe() {
  return typeof T.isGameOver == "function" ? T.isGameOver() : Fe();
}
function qe(r) {
  return r === "w" ? "White" : "Black";
}
function Yi(r, e) {
  return r >= 0 && r < 8 && e >= 0 && e < 8;
}
function wr(r, e) {
  return `${ct[r]}${e + 1}`;
}
function Zi(r) {
  const e = ct.indexOf(r[0]), t = Number(r[1]) - 1;
  return be.value === "white" ? { file: e, row: 7 - t } : { file: 7 - e, row: t };
}
function jr(r, e) {
  return Yi(r, e) ? be.value === "white" ? wr(r, 7 - e) : wr(7 - r, e) : null;
}
function Xi(r) {
  const e = Zi(r);
  return { x: ne + e.file * V + V / 2, y: ne + e.row * V + V / 2 };
}
function ut(r) {
  return r ? T.moves({ verbose: !0, square: r }) : T.moves({ verbose: !0 });
}
function Ji(r) {
  for (const e of T.board())
    for (const t of e)
      if (t?.type === "k" && t.color === r) return t.square;
  return null;
}
function ft() {
  if ($r()) {
    const t = T.turn() === "w" ? "Black" : "White";
    ee.value = `Checkmate. ${t} wins. Start a new game or undo to review.`;
    return;
  }
  if (Or()) {
    ee.value = "Stalemate. The game is drawn.";
    return;
  }
  if (Nr()) {
    ee.value = "Draw by insufficient material, repetition, or the fifty-move rule.";
    return;
  }
  const r = at() ? " — check." : ".", e = oe.value === "ai" && T.turn() === "w" ? "Your move as White" : `${qe(T.turn())} to move`;
  ee.value = `${e}${r}`;
}
function es() {
  const r = ut();
  if (!r.length) return null;
  let e = r[0], t = -1 / 0;
  for (const n of r) {
    const i = ct.indexOf(n.to[0]), s = Number(n.to[1]) - 1;
    let l = (7 - (Math.abs(i - 3.5) + Math.abs(s - 3.5))) * 3;
    n.captured && (l += Et[n.captured] * 1.2 - Et[n.piece] * 0.08), n.promotion && (l += Et[n.promotion] * 0.9), n.san.includes("#") ? l += 1e5 : n.san.includes("+") && (l += 120), (n.flags.includes("k") || n.flags.includes("q")) && (l += 60), l > t && (t = l, e = n);
  }
  return e;
}
function Rr() {
  if (se.value = null, le.value = null, ge.value += 1, !Fe() && oe.value === "ai" && T.turn() === "b") {
    const r = es();
    r && (T.move({ from: r.from, to: r.to, promotion: r.promotion }), ge.value += 1);
  }
  ft();
}
function ts(r, e) {
  const t = ut(r).filter((s) => s.to === e);
  if (!t.length) {
    ee.value = "That destination is not legal for the selected piece.";
    return;
  }
  if (t.filter((s) => s.promotion).length) {
    le.value = { from: r, to: e }, ee.value = "Choose the promotion piece in the side panel.", ge.value += 1;
    return;
  }
  const i = t[0];
  T.move({ from: i.from, to: i.to }), Rr();
}
function et(r) {
  const e = le.value;
  if (e)
    try {
      T.move({ from: e.from, to: e.to, promotion: r }), Rr();
    } catch {
      le.value = null, ft();
    }
}
function rs(r) {
  if (Fe() || le.value || oe.value === "ai" && T.turn() !== "w") return;
  const e = T.get(r), t = se.value;
  if (t) {
    if (t === r) {
      se.value = null, ft();
      return;
    }
    if (ut(t).some((n) => n.to === r)) {
      ts(t, r);
      return;
    }
  }
  if (e && e.color === T.turn()) {
    se.value = r, ee.value = `${qe(e.color)} ${e.type.toUpperCase()} selected on ${r}. Legal destinations are marked.`, ge.value += 1;
    return;
  }
  t && (ee.value = "That destination is not legal for the selected piece.");
}
function Ar(r = oe.value) {
  oe.value = r, T.reset(), se.value = null, le.value = null, ge.value += 1, ee.value = r === "ai" ? "White to move. Select a piece to see its legal moves." : "White to move. Local two-player game.";
}
function ns() {
  if (le.value) {
    le.value = null, ft();
    return;
  }
  const r = T.history({ verbose: !0 });
  if (!r.length) {
    ee.value = "There is no move to undo.";
    return;
  }
  const e = r[r.length - 1], t = oe.value === "ai" && e.color === "b" && r.length >= 2 ? 2 : 1;
  for (let n = 0; n < t; n += 1) T.undo();
  se.value = null, ge.value += 1, ee.value = `Undid ${t === 2 ? "the last round" : "the last move"}. ${qe(T.turn())} to move.`;
}
function is(r) {
  const e = r;
  if (!e || typeof e.x != "number" || typeof e.y != "number") return null;
  const t = J.scale || 1, n = e.x / t, i = e.y / t, s = Math.floor((n - ne) / V), o = Math.floor((i - ne) / V);
  return jr(s, o);
}
async function ss() {
  try {
    const e = (await Q.App.getHostInfo())?.viewport, t = typeof e?.width == "number" && e.width > 0 ? e.width : 1150, n = typeof e?.height == "number" && e.height > 0 ? e.height : 760, i = t < 560 ? 150 : t < 760 ? 200 : 272;
    J.panelWidth = i;
    const s = Math.max(80, t - i - 54), o = Math.max(180, n - 16), l = Math.max(0.18, Math.min(1.08, Math.min(s / Se, o / Se)));
    J.scale = l, J.offsetX = 12 + Math.max(0, (s - Se * l) / 2), J.offsetY = 8 + Math.max(0, (o - Se * l) / 2);
  } catch {
    J.scale = 0.9, J.offsetX = 20, J.offsetY = 8;
  }
  Tr.value += 1;
}
function ie(r, e, t = "outline", n = r) {
  return P.button({
    label: n,
    variant: t,
    onPress: e,
    children: [
      P.row({ paddingHorizontal: 11, paddingVertical: 7, main: "center", cross: "center" }, [
        P.text({ content: r, size: 12, weight: t === "primary" ? 700 : 550 })
      ])
    ]
  });
}
function Ct(r, e) {
  return P.row({ main: "space-between", cross: "center" }, [
    P.text({ content: r, size: 12, color: Ae }),
    P.text({ content: e, size: 12, weight: 650, color: st })
  ]);
}
Q.ready(async () => {
  async function r() {
    await ss(), await Q.UI.setPopupVisible("main", !0);
  }
  await Q.App.registerToolbarItem(
    { key: "chess-game", label: "Open Chess", icon: "grid-4x4" },
    r
  ), await Q.App.registerCommandPalette(
    { key: "chess-game-open", label: "Chess: open game" },
    r
  ), await Q.UI.popup({ key: "main", title: "Chess", width: 1, height: 1, chrome: "frameless" }, () => {
    ge.value, Tr.value;
    const e = J.scale, t = (v) => v * e, n = (v) => Math.max(1, Math.round(t(v))), i = (v) => {
      const O = Xi(v);
      return { x: t(O.x), y: t(O.y) };
    }, s = [
      P.positioned({
        key: "board-surface",
        x: 0,
        y: 0,
        child: P.column({ width: n(Se), height: n(Se), background: "#5b3822", borderColor: zi, borderWidth: n(2), cornerRadius: n(14), shadow: !0 }, [])
      })
    ], o = T.turn(), l = se.value ? ut(se.value) : [], d = /* @__PURE__ */ new Map();
    for (const v of l) {
      const O = d.get(v.to) ?? [];
      O.push(v), d.set(v.to, O);
    }
    const g = T.history({ verbose: !0 }), _ = g.length ? g[g.length - 1] : null, I = at() ? Ji(o) : null;
    for (let v = 0; v < 8; v += 1)
      for (let O = 0; O < 8; O += 1) {
        const M = jr(O, v);
        if (!M) continue;
        const W = T.get(M), pe = t(ne + O * V), We = t(ne + v * V);
        let ye = (O + v) % 2 === (be.value === "white" ? 0 : 1) ? Di : Li;
        _ && (_.from === M || _.to === M) && (ye = Ui), se.value === M && (ye = Ki), I === M && (ye = Fi), s.push(P.positioned({
          key: `square-${M}`,
          x: pe,
          y: We,
          child: P.column({ width: n(V), height: n(V), main: "center", cross: "center", background: ye }, W ? [
            P.text({
              content: Gi[`${W.color}${W.type}`],
              size: n(40),
              weight: 700,
              color: W.color === "w" ? Vi : Qi
            })
          ] : [])
        }));
      }
    for (const [v, O] of d) {
      const M = i(v), W = !!T.get(v) || O.some((pe) => typeof pe.isEnPassant == "function" ? pe.isEnPassant() : pe.flags.includes("e"));
      s.push(P.positioned({
        key: `dest-${v}`,
        x: M.x - t(W ? 19 : 8),
        y: M.y - t(W ? 19 : 8),
        child: P.circle({
          diameter: n(W ? 38 : 16),
          fill: W ? "#00000000" : "#38bdf899",
          stroke: W ? kr : "#0f766e",
          strokeWidth: W ? n(3) : 1
        })
      }));
    }
    for (let v = 0; v < 8; v += 1) {
      const O = be.value === "white" ? v : 7 - v;
      s.push(P.positioned({
        key: `file-${v}`,
        x: t(ne + v * V + V / 2 - 4),
        y: t(ne + xr + 6),
        child: P.text({ content: ct[O], size: n(10), weight: 700, color: "#d6c4a8" })
      }));
      const M = be.value === "white" ? 8 - v : v + 1;
      s.push(P.positioned({
        key: `rank-${v}`,
        x: t(9),
        y: t(ne + v * V + V / 2 - 6),
        child: P.text({ content: String(M), size: n(10), weight: 700, color: "#d6c4a8" })
      }));
    }
    const p = g.slice(-8).reverse().map((v, O) => {
      const M = g.length - O;
      return P.row({ gap: 8, main: "space-between" }, [
        P.text({ content: `${M}. ${qe(v.color)}`, size: 12, color: st }),
        P.text({ content: v.san, size: 12, weight: 650, color: Ae, mono: !0 })
      ]);
    }), b = le.value ? [
      P.text({ content: "Promote to", size: 11, weight: 700, color: Ae }),
      P.row({ gap: 8, flexWrap: !0 }, [
        ie("Queen", () => et("q"), "primary"),
        ie("Rook", () => et("r"), "outline"),
        ie("Bishop", () => et("b"), "outline"),
        ie("Knight", () => et("n"), "outline")
      ])
    ] : [], x = P.column({ gap: 13, padding: 18, width: J.panelWidth, background: Wi, borderColor: Hi, borderWidth: 1, cornerRadius: 18, shadow: !0 }, [
      P.row({ main: "space-between", cross: "center" }, [
        P.column({ gap: 3 }, [
          P.text({ content: "Chess", size: 22, weight: 750, color: st }),
          P.text({ content: oe.value === "ai" ? "VS COMPUTER" : "TWO PLAYERS", size: 10, weight: 750, color: kr })
        ]),
        ie("Close", () => void Q.UI.setPopupVisible("main", !1), "ghost", "Close Chess")
      ]),
      P.text({ content: ee.value, size: 13, color: Fe() ? "#fda4af" : st, lineHeight: 19 }),
      P.column({ gap: 7 }, [
        Ct("Turn", Fe() ? "Finished" : qe(T.turn())),
        Ct("Half moves", String(g.length)),
        Ct("Check", at() ? qe(T.turn()) : "—")
      ]),
      ...b,
      P.row({ gap: 8, flexWrap: !0 }, [
        ie("New game", () => Ar(), "primary"),
        ie("Undo", ns, "outline"),
        ie("Flip", () => {
          be.value = be.value === "white" ? "black" : "white", ge.value += 1;
        }, "outline"),
        ie(oe.value === "ai" ? "Two players" : "Vs computer", () => Ar(oe.value === "ai" ? "local" : "ai"), "outline", "Switch game mode")
      ]),
      P.column({ gap: 7 }, [
        P.text({ content: "LATEST MOVES", size: 10, weight: 750, color: Ae }),
        ...p.length ? p : [P.text({ content: "No moves yet.", size: 12, color: Ae })]
      ]),
      P.text({ content: "Select a piece. Dots are moves; rings are captures.", size: 11, color: Ae, lineHeight: 16 })
    ]);
    return P.overlay([
      P.canvas({
        children: s,
        background: "#121416",
        offsetX: J.offsetX,
        offsetY: J.offsetY,
        scale: 1,
        onPointer: (v) => {
          const O = v, M = is(v);
          O?.type === "up" && M && rs(M);
        }
      }),
      P.align({ alignment: "top-trailing", child: P.column({ padding: 18 }, [x]) })
    ]);
  });
});
export {
  as as run
};
