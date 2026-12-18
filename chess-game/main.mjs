const hr = "pnbrqkPNBRQK", _t = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", pr = ["1-0", "0-1", "1/2-1/2", "*"], wt = {
  b: [16, 32, 17, 15],
  w: [-16, -32, -17, -15]
}, zt = {
  n: [-18, -33, -31, -14, 18, 33, 31, 14],
  b: [-17, -15, 17, 15],
  r: [-16, 1, 16, -1],
  q: [-17, -16, -15, 1, 17, 16, 15, -1],
  k: [-17, -16, -15, 1, 17, 16, 15, -1]
}, vr = [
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
], br = [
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
], mr = { p: 0, n: 1, b: 2, r: 3, q: 4, k: 5 }, v = {
  NORMAL: 1,
  CAPTURE: 2,
  BIG_PAWN: 4,
  EP_CAPTURE: 8,
  PROMOTION: 16,
  KSIDE_CASTLE: 32,
  QSIDE_CASTLE: 64
}, _r = 7, wr = 6, kr = 1, Ir = 0, O = {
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
}, ve = {
  w: [
    { square: O.a1, flag: v.QSIDE_CASTLE },
    { square: O.h1, flag: v.KSIDE_CASTLE }
  ],
  b: [
    { square: O.a8, flag: v.QSIDE_CASTLE },
    { square: O.h8, flag: v.KSIDE_CASTLE }
  ]
}, Ar = 0, Kt = 1;
function Pr(e, t) {
  for (var r = e.from, n = e.to, a = e.piece, l = 0, c = 0, h = 0, E = 0, A = t.length; E < A; E++) {
    var I = t[E].from, V = t[E].to, G = t[E].piece;
    a === G && r !== I && n === V && (l++, we(r) === we(I) && c++, Xe(r) === Xe(I) && h++);
  }
  return l > 0 ? c > 0 && h > 0 ? Y(r) : h > 0 ? Y(r).charAt(1) : Y(r).charAt(0) : "";
}
function qr(e) {
  var t = e.charAt(0);
  if (t >= "a" && t <= "h") {
    var r = e.match(/[a-h]\d.*[a-h]\d/);
    return r ? void 0 : ae;
  }
  return t = t.toLowerCase(), t === "o" ? xe : t;
}
function Wt(e) {
  return e.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
}
function we(e) {
  return e >> 4;
}
function Xe(e) {
  return e & 15;
}
function Y(e) {
  var t = Xe(e), r = we(e);
  return "abcdefgh".substring(t, t + 1) + "87654321".substring(r, r + 1);
}
function We(e) {
  return e === se ? be : se;
}
function Sr(e) {
  return "0123456789".indexOf(e) !== -1;
}
function or(e) {
  var t = e instanceof Array ? [] : {};
  for (var r in e)
    typeof r == "object" ? t[r] = or(e[r]) : t[r] = e[r];
  return t;
}
function Ht(e) {
  return e.replace(/^\s+|\s+$/g, "");
}
const be = "b", se = "w", te = -1, ae = "p", Qt = "n", ot = "b", Er = "r", Cr = "q", xe = "k", Tr = {
  NORMAL: "n",
  CAPTURE: "c",
  BIG_PAWN: "b",
  EP_CAPTURE: "e",
  PROMOTION: "p",
  KSIDE_CASTLE: "k",
  QSIDE_CASTLE: "q"
}, xr = function(e) {
  var t = new Array(128), r = { w: te, b: te }, n = se, a = { w: 0, b: 0 }, l = te, c = 0, h = 1, E = [], A = {}, I = {};
  X(typeof e > "u" ? _t : e);
  function V(o) {
    typeof o > "u" && (o = !1), t = new Array(128), r = { w: te, b: te }, n = se, a = { w: 0, b: 0 }, l = te, c = 0, h = 1, E = [], o || (A = {}), I = {}, K(q());
  }
  function G() {
    for (var o = [], i = {}, u = function(f) {
      f in I && (i[f] = I[f]);
    }; E.length > 0; )
      o.push(pe());
    for (u(q()); o.length > 0; )
      ce(o.pop()), u(q());
    I = i;
  }
  function re() {
    X(_t);
  }
  function X(o, i) {
    typeof i > "u" && (i = !1);
    var u = o.split(/\s+/), f = u[0], g = 0;
    if (!_(o).valid)
      return !1;
    V(i);
    for (var d = 0; d < f.length; d++) {
      var p = f.charAt(d);
      if (p === "/")
        g += 8;
      else if (Sr(p))
        g += parseInt(p, 10);
      else {
        var P = p < "a" ? se : be;
        et({ type: p.toLowerCase(), color: P }, Y(g)), g++;
      }
    }
    return n = u[1], u[2].indexOf("K") > -1 && (a.w |= v.KSIDE_CASTLE), u[2].indexOf("Q") > -1 && (a.w |= v.QSIDE_CASTLE), u[2].indexOf("k") > -1 && (a.b |= v.KSIDE_CASTLE), u[2].indexOf("q") > -1 && (a.b |= v.QSIDE_CASTLE), l = u[3] === "-" ? te : O[u[3]], c = parseInt(u[4], 10), h = parseInt(u[5], 10), K(q()), !0;
  }
  function _(o) {
    var i = {
      0: "No errors.",
      1: "FEN string must contain six space-delimited fields.",
      2: "6th field (move number) must be a positive integer.",
      3: "5th field (half move counter) must be a non-negative integer.",
      4: "4th field (en-passant square) is invalid.",
      5: "3rd field (castling availability) is invalid.",
      6: "2nd field (side to move) is invalid.",
      7: "1st field (piece positions) does not contain 8 '/'-delimited rows.",
      8: "1st field (piece positions) is invalid [consecutive numbers].",
      9: "1st field (piece positions) is invalid [invalid piece].",
      10: "1st field (piece positions) is invalid [row too large].",
      11: "Illegal en-passant square"
    }, u = o.split(/\s+/);
    if (u.length !== 6)
      return { valid: !1, error_number: 1, error: i[1] };
    if (isNaN(parseInt(u[5])) || parseInt(u[5], 10) <= 0)
      return { valid: !1, error_number: 2, error: i[2] };
    if (isNaN(parseInt(u[4])) || parseInt(u[4], 10) < 0)
      return { valid: !1, error_number: 3, error: i[3] };
    if (!/^(-|[abcdefgh][36])$/.test(u[3]))
      return { valid: !1, error_number: 4, error: i[4] };
    if (!/^(KQ?k?q?|Qk?q?|kq?|q|-)$/.test(u[2]))
      return { valid: !1, error_number: 5, error: i[5] };
    if (!/^(w|b)$/.test(u[1]))
      return { valid: !1, error_number: 6, error: i[6] };
    var f = u[0].split("/");
    if (f.length !== 8)
      return { valid: !1, error_number: 7, error: i[7] };
    for (var g = 0; g < f.length; g++) {
      for (var d = 0, p = !1, P = 0; P < f[g].length; P++)
        if (isNaN(f[g][P])) {
          if (!/^[prnbqkPRNBQK]$/.test(f[g][P]))
            return { valid: !1, error_number: 9, error: i[9] };
          d += 1, p = !1;
        } else {
          if (p)
            return { valid: !1, error_number: 8, error: i[8] };
          d += parseInt(f[g][P], 10), p = !0;
        }
      if (d !== 8)
        return { valid: !1, error_number: 10, error: i[10] };
    }
    return u[3][1] == "3" && u[1] == "w" || u[3][1] == "6" && u[1] == "b" ? { valid: !1, error_number: 11, error: i[11] } : { valid: !0, error_number: 0, error: i[0] };
  }
  function q() {
    for (var o = 0, i = "", u = O.a8; u <= O.h1; u++) {
      if (t[u] == null)
        o++;
      else {
        o > 0 && (i += o, o = 0);
        var f = t[u].color, g = t[u].type;
        i += f === se ? g.toUpperCase() : g.toLowerCase();
      }
      u + 1 & 136 && (o > 0 && (i += o), u !== O.h1 && (i += "/"), o = 0, u += 8);
    }
    var d = "";
    a[se] & v.KSIDE_CASTLE && (d += "K"), a[se] & v.QSIDE_CASTLE && (d += "Q"), a[be] & v.KSIDE_CASTLE && (d += "k"), a[be] & v.QSIDE_CASTLE && (d += "q"), d = d || "-";
    var p = l === te ? "-" : Y(l);
    return [i, n, d, p, c, h].join(" ");
  }
  function D(o) {
    for (var i = 0; i < o.length; i += 2)
      typeof o[i] == "string" && typeof o[i + 1] == "string" && (A[o[i]] = o[i + 1]);
    return A;
  }
  function K(o) {
    E.length > 0 || (o !== _t ? (A.SetUp = "1", A.FEN = o) : (delete A.SetUp, delete A.FEN));
  }
  function Ce(o) {
    var i = t[O[o]];
    return i ? { type: i.type, color: i.color } : null;
  }
  function et(o, i) {
    if (!("type" in o && "color" in o) || hr.indexOf(o.type.toLowerCase()) === -1 || !(i in O))
      return !1;
    var u = O[i];
    return o.type == xe && !(r[o.color] == te || r[o.color] == u) ? !1 : (t[u] = { type: o.type, color: o.color }, o.type === xe && (r[o.color] = u), K(q()), !0);
  }
  function Nt(o) {
    var i = Ce(o);
    return t[O[o]] = null, i && i.type === xe && (r[i.color] = te), K(q()), i;
  }
  function Ie(o, i, u, f, g) {
    var d = {
      color: n,
      from: i,
      to: u,
      flags: f,
      piece: o[i].type
    };
    return g && (d.flags |= v.PROMOTION, d.promotion = g), o[u] ? d.captured = o[u].type : f & v.EP_CAPTURE && (d.captured = ae), d;
  }
  function ne(o) {
    function i(ie, Me, U, W, Te) {
      if (ie[U].type === ae && (we(W) === Ir || we(W) === _r))
        for (var ze = [Cr, Er, ot, Qt], qe = 0, Ke = ze.length; qe < Ke; qe++)
          Me.push(Ie(ie, U, W, Te, ze[qe]));
      else
        Me.push(Ie(ie, U, W, Te));
    }
    var u = [], f = n, g = We(f), d = { b: kr, w: wr }, p = O.a8, P = O.h1, x = !1, B = typeof o < "u" && "legal" in o ? o.legal : !0, M = typeof o < "u" && "piece" in o && typeof o.piece == "string" ? o.piece.toLowerCase() : !0;
    if (typeof o < "u" && "square" in o)
      if (o.square in O)
        p = P = O[o.square], x = !0;
      else
        return [];
    for (var m = p; m <= P; m++) {
      if (m & 136) {
        m += 7;
        continue;
      }
      var R = t[m];
      if (!(R == null || R.color !== f)) {
        if (R.type === ae && (M === !0 || M === ae)) {
          var T = m + wt[f][0];
          if (t[T] == null) {
            i(t, u, m, T, v.NORMAL);
            var T = m + wt[f][1];
            d[f] === we(m) && t[T] == null && i(t, u, m, T, v.BIG_PAWN);
          }
          for (j = 2; j < 4; j++) {
            var T = m + wt[f][j];
            T & 136 || (t[T] != null && t[T].color === g ? i(t, u, m, T, v.CAPTURE) : T === l && i(t, u, m, l, v.EP_CAPTURE));
          }
        } else if (M === !0 || M === R.type)
          for (var j = 0, L = zt[R.type].length; j < L; j++)
            for (var ee = zt[R.type][j], T = m; T += ee, !(T & 136); ) {
              if (t[T] == null)
                i(t, u, m, T, v.NORMAL);
              else {
                if (t[T].color === f) break;
                i(t, u, m, T, v.CAPTURE);
                break;
              }
              if (R.type === "n" || R.type === "k") break;
            }
      }
    }
    if ((M === !0 || M === xe) && (!x || P === r[f])) {
      if (a[f] & v.KSIDE_CASTLE) {
        var z = r[f], oe = z + 2;
        t[z + 1] == null && t[oe] == null && !Ae(g, r[f]) && !Ae(g, z + 1) && !Ae(g, oe) && i(t, u, r[f], oe, v.KSIDE_CASTLE);
      }
      if (a[f] & v.QSIDE_CASTLE) {
        var z = r[f], oe = z - 2;
        t[z - 1] == null && t[z - 2] == null && t[z - 3] == null && !Ae(g, r[f]) && !Ae(g, z - 1) && !Ae(g, oe) && i(t, u, r[f], oe, v.QSIDE_CASTLE);
      }
    }
    if (!B)
      return u;
    for (var Pe = [], m = 0, L = u.length; m < L; m++)
      ce(u[m]), ht(f) || Pe.push(u[m]), pe();
    return Pe;
  }
  function $e(o, i) {
    var u = "";
    if (o.flags & v.KSIDE_CASTLE)
      u = "O-O";
    else if (o.flags & v.QSIDE_CASTLE)
      u = "O-O-O";
    else {
      if (o.piece !== ae) {
        var f = Pr(o, i);
        u += o.piece.toUpperCase() + f;
      }
      o.flags & (v.CAPTURE | v.EP_CAPTURE) && (o.piece === ae && (u += Y(o.from)[0]), u += "x"), u += Y(o.to), o.flags & v.PROMOTION && (u += "=" + o.promotion.toUpperCase());
    }
    return ce(o), tt() && (pt() ? u += "#" : u += "+"), pe(), u;
  }
  function Ae(o, i) {
    for (var u = O.a8; u <= O.h1; u++) {
      if (u & 136) {
        u += 7;
        continue;
      }
      if (!(t[u] == null || t[u].color !== o)) {
        var f = t[u], g = u - i, d = g + 119;
        if (vr[d] & 1 << mr[f.type]) {
          if (f.type === ae) {
            if (g > 0) {
              if (f.color === se) return !0;
            } else if (f.color === be) return !0;
            continue;
          }
          if (f.type === "n" || f.type === "k") return !0;
          for (var p = br[d], P = u + p, x = !1; P !== i; ) {
            if (t[P] != null) {
              x = !0;
              break;
            }
            P += p;
          }
          if (!x) return !0;
        }
      }
    }
    return !1;
  }
  function ht(o) {
    return Ae(We(o), r[o]);
  }
  function tt() {
    return ht(n);
  }
  function pt() {
    return tt() && ne().length === 0;
  }
  function vt() {
    return !tt() && ne().length === 0;
  }
  function bt() {
    for (var o = {}, i = [], u = 0, f = 0, g = O.a8; g <= O.h1; g++) {
      if (f = (f + 1) % 2, g & 136) {
        g += 7;
        continue;
      }
      var d = t[g];
      d && (o[d.type] = d.type in o ? o[d.type] + 1 : 1, d.type === ot && i.push(f), u++);
    }
    if (u === 2)
      return !0;
    if (
      /* k vs. kn .... or .... k vs. kb */
      u === 3 && (o[ot] === 1 || o[Qt] === 1)
    )
      return !0;
    if (u === o[ot] + 2) {
      for (var p = 0, P = i.length, g = 0; g < P; g++)
        p += i[g];
      if (p === 0 || p === P)
        return !0;
    }
    return !1;
  }
  function mt() {
    for (var o = [], i = {}, u = !1; ; ) {
      var f = pe();
      if (!f) break;
      o.push(f);
    }
    for (; ; ) {
      var g = q().split(" ").slice(0, 4).join(" ");
      if (i[g] = g in i ? i[g] + 1 : 1, i[g] >= 3 && (u = !0), !o.length)
        break;
      ce(o.pop());
    }
    return u;
  }
  function yr(o) {
    E.push({
      move: o,
      kings: { b: r.b, w: r.w },
      turn: n,
      castling: { b: a.b, w: a.w },
      ep_square: l,
      half_moves: c,
      move_number: h
    });
  }
  function ce(o) {
    var i = n, u = We(i);
    if (yr(o), t[o.to] = t[o.from], t[o.from] = null, o.flags & v.EP_CAPTURE && (n === be ? t[o.to - 16] = null : t[o.to + 16] = null), o.flags & v.PROMOTION && (t[o.to] = { type: o.promotion, color: i }), t[o.to].type === xe) {
      if (r[t[o.to].color] = o.to, o.flags & v.KSIDE_CASTLE) {
        var f = o.to - 1, g = o.to + 1;
        t[f] = t[g], t[g] = null;
      } else if (o.flags & v.QSIDE_CASTLE) {
        var f = o.to + 1, g = o.to - 2;
        t[f] = t[g], t[g] = null;
      }
      a[i] = "";
    }
    if (a[i]) {
      for (var d = 0, p = ve[i].length; d < p; d++)
        if (o.from === ve[i][d].square && a[i] & ve[i][d].flag) {
          a[i] ^= ve[i][d].flag;
          break;
        }
    }
    if (a[u]) {
      for (var d = 0, p = ve[u].length; d < p; d++)
        if (o.to === ve[u][d].square && a[u] & ve[u][d].flag) {
          a[u] ^= ve[u][d].flag;
          break;
        }
    }
    o.flags & v.BIG_PAWN ? n === "b" ? l = o.to - 16 : l = o.to + 16 : l = te, o.piece === ae || o.flags & (v.CAPTURE | v.EP_CAPTURE) ? c = 0 : c++, n === be && h++, n = We(n);
  }
  function pe() {
    var o = E.pop();
    if (o == null)
      return null;
    var i = o.move;
    r = o.kings, n = o.turn, a = o.castling, l = o.ep_square, c = o.half_moves, h = o.move_number;
    var u = n, f = We(n);
    if (t[i.from] = t[i.to], t[i.from].type = i.piece, t[i.to] = null, i.flags & v.CAPTURE)
      t[i.to] = { type: i.captured, color: f };
    else if (i.flags & v.EP_CAPTURE) {
      var g;
      u === be ? g = i.to - 16 : g = i.to + 16, t[g] = { type: ae, color: f };
    }
    if (i.flags & (v.KSIDE_CASTLE | v.QSIDE_CASTLE)) {
      var d, p;
      i.flags & v.KSIDE_CASTLE ? (d = i.to + 1, p = i.to - 1) : i.flags & v.QSIDE_CASTLE && (d = i.to - 2, p = i.to + 1), t[d] = t[p], t[p] = null;
    }
    return i;
  }
  function Dt(o, i) {
    for (var u = Wt(o), f = 0; f < 2; f++) {
      if (f == Kt) {
        if (!i)
          return null;
        var g = !1, d = u.match(
          /([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/
        );
        if (d) {
          var p = d[1], P = d[2], x = d[3], B = d[4];
          P.length == 1 && (g = !0);
        } else {
          var d = u.match(
            /([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/
          );
          if (d) {
            var p = d[1], P = d[2], x = d[3], B = d[4];
            if (P.length == 1)
              var g = !0;
          }
        }
      }
      for (var M = qr(u), m = ne({
        legal: !0,
        piece: p || M
      }), R = 0, T = m.length; R < T; R++)
        switch (f) {
          case Ar: {
            if (u === Wt($e(m[R], m)))
              return m[R];
            break;
          }
          case Kt:
            if (d) {
              if ((!p || p.toLowerCase() == m[R].piece) && O[P] == m[R].from && O[x] == m[R].to && (!B || B.toLowerCase() == m[R].promotion))
                return m[R];
              if (g) {
                var j = Y(m[R].from);
                if ((!p || p.toLowerCase() == m[R].piece) && O[x] == m[R].to && (P == j[0] || P == j[1]) && (!B || B.toLowerCase() == m[R].promotion))
                  return m[R];
              }
            }
        }
    }
    return null;
  }
  function rt(o) {
    var i = or(o);
    i.san = $e(i, ne({ legal: !0 })), i.to = Y(i.to), i.from = Y(i.from);
    var u = "";
    for (var f in v)
      v[f] & i.flags && (u += Tr[f]);
    return i.flags = u, i;
  }
  function Lt(o) {
    for (var i = ne({ legal: !1 }), u = 0, f = n, g = 0, d = i.length; g < d; g++) {
      if (ce(i[g]), !ht(f))
        if (o - 1 > 0) {
          var p = Lt(o - 1);
          u += p;
        } else
          u++;
      pe();
    }
    return u;
  }
  return {
    /***************************************************************************
     * PUBLIC API
     **************************************************************************/
    load: function(o) {
      return X(o);
    },
    reset: function() {
      return re();
    },
    moves: function(o) {
      for (var i = ne(o), u = [], f = 0, g = i.length; f < g; f++)
        typeof o < "u" && "verbose" in o && o.verbose ? u.push(rt(i[f])) : u.push(
          $e(i[f], ne({ legal: !0 }))
        );
      return u;
    },
    in_check: function() {
      return tt();
    },
    in_checkmate: function() {
      return pt();
    },
    in_stalemate: function() {
      return vt();
    },
    in_draw: function() {
      return c >= 100 || vt() || bt() || mt();
    },
    insufficient_material: function() {
      return bt();
    },
    in_threefold_repetition: function() {
      return mt();
    },
    game_over: function() {
      return c >= 100 || pt() || vt() || bt() || mt();
    },
    validate_fen: function(o) {
      return _(o);
    },
    fen: function() {
      return q();
    },
    board: function() {
      for (var o = [], i = [], u = O.a8; u <= O.h1; u++)
        t[u] == null ? i.push(null) : i.push({
          square: Y(u),
          type: t[u].type,
          color: t[u].color
        }), u + 1 & 136 && (o.push(i), i = [], u += 8);
      return o;
    },
    pgn: function(o) {
      var i = typeof o == "object" && typeof o.newline_char == "string" ? o.newline_char : `
`, u = typeof o == "object" && typeof o.max_width == "number" ? o.max_width : 0, f = [], g = !1;
      for (var d in A)
        f.push("[" + d + ' "' + A[d] + '"]' + i), g = !0;
      g && E.length && f.push(i);
      for (var p = function(j) {
        var L = I[q()];
        if (typeof L < "u") {
          var ee = j.length > 0 ? " " : "";
          j = `${j}${ee}{${L}}`;
        }
        return j;
      }, P = []; E.length > 0; )
        P.push(pe());
      var x = [], B = "";
      for (P.length === 0 && x.push(p("")); P.length > 0; ) {
        B = p(B);
        var M = P.pop();
        if (!E.length && M.color === "b") {
          const j = `${h}. ...`;
          B = B ? `${B} ${j}` : j;
        } else M.color === "w" && (B.length && x.push(B), B = h + ".");
        B = B + " " + $e(M, ne({ legal: !0 })), ce(M);
      }
      if (B.length && x.push(p(B)), typeof A.Result < "u" && x.push(A.Result), u === 0)
        return f.join("") + x.join(" ");
      for (var m = function() {
        return f.length > 0 && f[f.length - 1] === " " ? (f.pop(), !0) : !1;
      }, R = function(j, L) {
        for (var ee of L.split(" "))
          if (ee) {
            if (j + ee.length > u) {
              for (; m(); )
                j--;
              f.push(i), j = 0;
            }
            f.push(ee), j += ee.length, f.push(" "), j++;
          }
        return m() && j--, j;
      }, T = 0, d = 0; d < x.length; d++) {
        if (T + x[d].length > u && x[d].includes("{")) {
          T = R(T, x[d]);
          continue;
        }
        T + x[d].length > u && d !== 0 ? (f[f.length - 1] === " " && f.pop(), f.push(i), T = 0) : d !== 0 && (f.push(" "), T++), f.push(x[d]), T += x[d].length;
      }
      return f.join("");
    },
    load_pgn: function(o, i) {
      var u = typeof i < "u" && "sloppy" in i ? i.sloppy : !1;
      function f(U) {
        return U.replace(/\\/g, "\\");
      }
      function g(U, W) {
        for (var Te = typeof W == "object" && typeof W.newline_char == "string" ? W.newline_char : `\r?
`, ze = {}, qe = U.split(new RegExp(f(Te))), Ke = "", $t = "", nt = 0; nt < qe.length; nt++) {
          var Mt = /^\s*\[([A-Za-z]+)\s*"(.*)"\s*\]\s*$/;
          Ke = qe[nt].replace(Mt, "$1"), $t = qe[nt].replace(Mt, "$2"), Ht(Ke).length > 0 && (ze[Ke] = $t);
        }
        return ze;
      }
      o = o.trim();
      var d = typeof i == "object" && typeof i.newline_char == "string" ? i.newline_char : `\r?
`, p = new RegExp(
        "^(\\[((?:" + f(d) + ")|.)*\\])(?:\\s*" + f(d) + "){2}"
      ), P = p.test(o) ? p.exec(o)[1] : "";
      re();
      var x = g(P, i), B = "";
      for (var M in x)
        M.toLowerCase() === "fen" && (B = x[M]), D([M, x[M]]);
      if (u) {
        if (B && !X(B, !0))
          return !1;
      } else if (x.SetUp === "1" && !("FEN" in x && X(x.FEN, !0)))
        return !1;
      for (var m = function(U) {
        return Array.from(U).map(function(W) {
          return W.charCodeAt(0) < 128 ? W.charCodeAt(0).toString(16) : encodeURIComponent(W).replace(/\%/g, "").toLowerCase();
        }).join("");
      }, R = function(U) {
        return U.length == 0 ? "" : decodeURIComponent("%" + U.match(/.{1,2}/g).join("%"));
      }, T = function(U) {
        return U = U.replace(new RegExp(f(d), "g"), " "), `{${m(U.slice(1, U.length - 1))}}`;
      }, j = function(U) {
        if (U.startsWith("{") && U.endsWith("}"))
          return R(U.slice(1, U.length - 1));
      }, L = o.replace(P, "").replace(
        /* encode comments so they don't get deleted below */
        new RegExp(`({[^}]*})+?|;([^${f(d)}]*)`, "g"),
        function(U, W, Te) {
          return W !== void 0 ? T(W) : " " + T(`{${Te.slice(1)}}`);
        }
      ).replace(new RegExp(f(d), "g"), " "), ee = /(\([^\(\)]+\))+?/g; ee.test(L); )
        L = L.replace(ee, "");
      L = L.replace(/\d+\.(\.\.)?/g, ""), L = L.replace(/\.\.\./g, ""), L = L.replace(/\$\d+/g, "");
      var z = Ht(L).split(new RegExp(/\s+/));
      z = z.join(",").replace(/,,+/g, ",").split(",");
      for (var oe = "", Pe = "", ie = 0; ie < z.length; ie++) {
        var Me = j(z[ie]);
        if (Me !== void 0) {
          I[q()] = Me;
          continue;
        }
        if (oe = Dt(z[ie], u), oe == null)
          if (pr.indexOf(z[ie]) > -1)
            Pe = z[ie];
          else
            return !1;
        else
          Pe = "", ce(oe);
      }
      return Pe && Object.keys(A).length && !A.Result && D(["Result", Pe]), !0;
    },
    header: function() {
      return D(arguments);
    },
    turn: function() {
      return n;
    },
    move: function(o, i) {
      var u = typeof i < "u" && "sloppy" in i ? i.sloppy : !1, f = null;
      if (typeof o == "string")
        f = Dt(o, u);
      else if (typeof o == "object") {
        for (var g = ne(), d = 0, p = g.length; d < p; d++)
          if (o.from === Y(g[d].from) && o.to === Y(g[d].to) && (!("promotion" in g[d]) || o.promotion === g[d].promotion)) {
            f = g[d];
            break;
          }
      }
      if (!f)
        return null;
      var P = rt(f);
      return ce(f), P;
    },
    undo: function() {
      var o = pe();
      return o ? rt(o) : null;
    },
    clear: function() {
      return V();
    },
    put: function(o, i) {
      return et(o, i);
    },
    get: function(o) {
      return Ce(o);
    },
    ascii() {
      for (var o = `   +------------------------+
`, i = O.a8; i <= O.h1; i++) {
        if (Xe(i) === 0 && (o += " " + "87654321"[we(i)] + " |"), t[i] == null)
          o += " . ";
        else {
          var u = t[i].type, f = t[i].color, g = f === se ? u.toUpperCase() : u.toLowerCase();
          o += " " + g + " ";
        }
        i + 1 & 136 && (o += `|
`, i += 8);
      }
      return o += `   +------------------------+
`, o += "     a  b  c  d  e  f  g  h", o;
    },
    remove: function(o) {
      return Nt(o);
    },
    perft: function(o) {
      return Lt(o);
    },
    square_color: function(o) {
      if (o in O) {
        var i = O[o];
        return (we(i) + Xe(i)) % 2 === 0 ? "light" : "dark";
      }
      return null;
    },
    history: function(o) {
      for (var i = [], u = [], f = typeof o < "u" && ("verbose" in o) && o.verbose; E.length > 0; )
        i.push(pe());
      for (; i.length > 0; ) {
        var g = i.pop();
        f ? u.push(rt(g)) : u.push($e(g, ne({ legal: !0 }))), ce(g);
      }
      return u;
    },
    get_comment: function() {
      return I[q()];
    },
    set_comment: function(o) {
      I[q()] = o.replace("{", "[").replace("}", "]");
    },
    delete_comment: function() {
      var o = I[q()];
      return delete I[q()], o;
    },
    get_comments: function() {
      return G(), Object.keys(I).map(function(o) {
        return { fen: o, comment: I[o] };
      });
    },
    delete_comments: function() {
      return G(), Object.keys(I).map(function(o) {
        var i = I[o];
        return delete I[o], { fen: o, comment: i };
      });
    }
  };
}, Ft = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ye extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Or = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function s(e) {
  throw new ye(e);
}
function F(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && s("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function k(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function a(c) {
    const h = F(c);
    return r += h, (h > 32768 || r > 65536) && s("Resource_limit"), c;
  }
  function l(c, h) {
    if ((++t > 4096 || h > 16 || (r += 16) > 65536) && s("Resource_limit"), c === null) return null;
    if (typeof c == "boolean") return c;
    if (typeof c == "string") return a(c);
    if (typeof c == "number")
      return Number.isFinite(c) || s("Invalid_request"), c;
    (typeof c != "object" || n.has(c)) && s("Invalid_request");
    const E = Array.isArray(c), A = Object.getPrototypeOf(c);
    (E ? A !== Array.prototype : A !== Object.prototype && A !== null) && s("Invalid_request"), n.add(c);
    try {
      const I = Object.getOwnPropertyDescriptors(c);
      if (Reflect.ownKeys(I).some((G) => typeof G != "string") && s("Invalid_request"), E)
        return c.length > 4096 && s("Resource_limit"), Object.keys(I).length !== c.length + 1 && s("Invalid_request"), Array.from({ length: c.length }, (G, re) => {
          const X = I[String(re)];
          return (!X || !("value" in X)) && s("Invalid_request"), l(X.value, h + 1);
        });
      const V = /* @__PURE__ */ Object.create(null);
      for (const G of Object.keys(I)) {
        const re = I[G];
        "value" in re || s("Invalid_request"), re.value !== void 0 && (V[a(G)] = l(re.value, h + 1));
      }
      return V;
    } finally {
      n.delete(c);
    }
  }
  return l(e, 0);
}
function b(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && s("Invalid_request"), e;
  if (typeof e == "string")
    return k(e), e.length || s("Invalid_request"), e;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && s("Invalid_request"), { uuid: t.uuid };
}
function Vt(e) {
  if (e === void 0) return !1;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && s("Invalid_request"), t.includeChildren === !0;
}
function jr(e) {
  typeof e != "string" && s("Invalid_request"), k(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || s("Invalid_request"), t;
}
function Z(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && s("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function ir(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function kt(e) {
  const t = k(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && s("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && s("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && s("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && s("Invalid_request"), t;
}
function Ve(e, t = !1) {
  const r = k(e);
  (!r || typeof r != "object" || Array.isArray(r)) && s("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && s("Resource_limit");
  for (const [a, l] of n)
    Qe(a), l === null ? t || s("Invalid_request") : typeof l != "string" && typeof l != "number" && typeof l != "boolean" && s("Unsupported");
  return Object.fromEntries(n);
}
function Rr(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && s("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && s("Invalid_request"), r === "keepUUID" && n && s("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Br(e) {
  const t = k(e);
  let r = 0, n = 0;
  const a = (l) => {
    ++r > 32 && s("Resource_limit"), (!l || typeof l != "object" || Array.isArray(l)) && s("Invalid_request");
    for (const h of Object.keys(l))
      (h === "uuid" || h === "customUUID") && s("Unsupported"), ["content", "properties", "children"].includes(h) || s("Invalid_request");
    typeof l.content != "string" && s("Invalid_request");
    const c = Ve(
      "properties" in l ? l.properties : {}
    );
    return n += Object.keys(c).length, n > 32 && s("Resource_limit"), "children" in l && !Array.isArray(l.children) && s("Invalid_request"), {
      content: me(l.content),
      properties: c,
      children: Array.isArray(l.children) ? l.children.map(a) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(a);
}
function Gt(e) {
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && s("Invalid_request"), Ve("properties" in t ? t.properties : {});
}
function Qe(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && s("Invalid_request"), F(e) > 64 && s("Resource_limit"), e;
}
function me(e) {
  return typeof e != "string" && s("Invalid_request"), k(e);
}
function Ur(e, t, r = !1) {
  if (e === void 0) return;
  const n = k(e);
  (!n || typeof n != "object" || Array.isArray(n)) && s("Invalid_request");
  for (const [a, l] of Object.entries(n))
    t.includes(a) || s("Invalid_request"), r && typeof l != "boolean" && s("Invalid_request"), (!r || l !== !1) && s("Unsupported");
}
function Nr(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || s("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ft.length || t.some((r) => !Ft.includes(r)) || new Set(t).size !== t.length) && s("Invalid_request"), Z({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Be = null, Le = null, St = !1, Ue = !1;
const Ne = /* @__PURE__ */ new Set(), Et = [], Ge = [];
let Ct = 0;
function jt(e) {
  return Ne.add(e), Promise.prototype.then.call(
    e,
    () => Ne.delete(e),
    () => Ne.delete(e)
  ), e;
}
class Dr extends Promise {
  then(t, r) {
    return jt(super.then(t, r));
  }
}
function y(e) {
  if (!Be) return Promise.reject(new ye("Invalid_request"));
  const t = e(Be).catch((r) => {
    throw typeof r == "string" && Or.has(r) ? new ye(r) : r;
  });
  return jt(t);
}
function Lr(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new ye("Unsupported")) : St ? e === void 0 ? Promise.resolve() : Promise.reject(new ye("Unsupported")) : new Dr(
    (t, r) => Et.push({ callback: e, resolve: t, reject: r })
  );
}
const $r = 32, Mr = 8192, zr = 2048;
let je = 0;
function Kr(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(k(e));
  } catch (t) {
    if (t instanceof ye) return `<${t.code}>`;
    throw t;
  }
}
function Wr(e, t) {
  let r = 0, n = "";
  for (const a of e) {
    const l = a.codePointAt(0);
    if (l >= 55296 && l <= 57343) continue;
    const c = l < 128 ? 1 : l < 2048 ? 2 : l < 65536 ? 3 : 4;
    if (r + c > t) break;
    n += a, r += c;
  }
  return n;
}
function Se(e, t) {
  if (Ge.length >= $r) {
    je++;
    return;
  }
  const r = Wr(
    t.map(Kr).join(" "),
    zr
  ), n = F(r);
  if (Ct + n > Mr) {
    je++;
    return;
  }
  Ct += n, Ge.push({ level: e, text: r });
}
function Yt(e, ...t) {
  (typeof e != "string" || !e.length) && s("Invalid_request");
  const r = k({ query: e, inputs: t });
  return y(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Hr(e) {
  const t = k(e);
  (!t || typeof t.text != "string" || !t.text.length) && s("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && s("Unsupported");
  return y((r) => r.querySimple(t));
}
const Rt = /* @__PURE__ */ new Map(), ft = /* @__PURE__ */ new Map(), lt = /* @__PURE__ */ new Map();
function Qr(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Fr(e) {
  return y(
    (t) => t.allocateCallback(
      (r, n) => Je(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && s("Invalid_request"), t.slot));
}
function Vr(e, t, r) {
  const n = Qr(e);
  r.set(n, t);
  let a = ft.get(n);
  return a || (a = Fr((l) => {
    const c = Rt.get(n);
    if (c) return c(l);
  }), ft.set(n, a)), a;
}
function ar(e) {
  Rt.delete(e);
  const t = ft.get(e);
  return t ? (ft.delete(e), t) : null;
}
function sr(e) {
  e.length !== 0 && Promise.all(e).then((t) => y((r) => r.releaseCallbacks(t))).catch(
    (t) => Se("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Gr(e, t) {
  const r = lt.get(e), n = [];
  for (const a of t.keys())
    if (!r || !r.has(a)) {
      const l = ar(a);
      l && n.push(l);
    }
  sr(n);
}
function Yr(e, t) {
  const r = [];
  for (const n of [...lt.get(e) ?? []])
    if (!t.has(n)) {
      const a = ar(n);
      a && r.push(a);
    }
  for (const [n, a] of t) Rt.set(n, a);
  t.size === 0 ? lt.delete(e) : lt.set(e, new Set(t.keys())), sr(r);
}
async function ut(e, t, r, n) {
  if (t > 64 && s("Resource_limit"), e !== null && typeof e == "object" && Ye.has(e))
    return await ut(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Vr(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return F(e) > 65536 && s("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || s("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && s("Resource_limit");
    const a = [];
    for (let l = 0; l < e.length; l++)
      a.push(await ut(e[l], t + 1, [...r, String(l)], n));
    return a;
  }
  if (typeof e == "object") {
    const a = Object.getPrototypeOf(e);
    a !== Object.prototype && a !== null && s("Invalid_request");
    const l = /* @__PURE__ */ Object.create(null);
    for (const c of Object.keys(e)) {
      F(c) > 128 && s("Resource_limit");
      const h = e[c];
      h !== void 0 && (l[c] = await ut(h, t + 1, [...r, c], n));
    }
    return l;
  }
  s("Invalid_request");
}
const Bt = /* @__PURE__ */ new Map();
let Tt = !1, xt = !1, Ot = !1;
function lr() {
  if (Bt.size !== 0) {
    if (!Be) {
      Ot = !0;
      return;
    }
    xt = !0, !Tt && (Tt = !0, jt(Promise.resolve().then(Zr)));
  }
}
async function Ut(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ut(await t(), 0, [e], r);
    await y((a) => a.setUiTree(e, n)), Yr(e, r);
  } catch (n) {
    throw Gr(e, r), n;
  }
}
async function Zr() {
  for (; xt; ) {
    xt = !1;
    for (const [e, t] of Bt)
      try {
        await Ut(e, t);
      } catch (r) {
        Se("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Tt = !1;
}
const Ye = /* @__PURE__ */ new WeakSet();
function Xr(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, lr());
    }
  };
  return Ye.add(r), r;
}
function It(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && s("Invalid_request"), F(e) > 64 && s("Resource_limit"), e;
}
function N(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || s("Invalid_request");
}
function C(e, t) {
  return Object.freeze({ type: e, ...t });
}
const w = Z({
  text(e) {
    return typeof e == "string" ? C("text", { content: e }) : (N(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), C("text", e));
  },
  button(e) {
    return N(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && s("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && s("Invalid_request"), C("button", e);
  },
  input(e) {
    return N(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && s("Invalid_request"), C("text-input", e);
  },
  checkbox(e) {
    return N(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && s("Invalid_request"), C("checkbox", e);
  },
  link(e) {
    return N(e, ["label", "url"]), C("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? C("column", { children: e }) : (N(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), C("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? C("row", { children: e }) : (N(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Ye.has(e.flexWrap) && s("Invalid_request"), C("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return C("grid", { columns: 1, children: e });
    N(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && Ye.has(r)) && s("Invalid_request"), C("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return N(e, ["diameter", "fill", "stroke", "strokeWidth"]), C("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return N(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && s("Invalid_request"), C("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? C("overlay", { children: e }) : (N(e, ["alignment", "children"]), C("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return N(e, ["alignment", "child"]), C("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return N(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && s("Invalid_request"), C("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Ye.has(t)) && s("Invalid_request"), C("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return C("divider", {});
  },
  spacer(e) {
    return C("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return C("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? C("canvas", { children: e }) : (N(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && s("Invalid_request"), C("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return N(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && s("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return N(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return N(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), C("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return N(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && s("Invalid_request"), C("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return N(e, ["tex", "display", "color", "fontSize"]), C("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? C("rich-text", { runs: e }) : (N(e, ["runs"]), C("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return N(e, ["key", "group", "child"]), C("drop-target", e);
  },
  dragSource(e) {
    N(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && s("Invalid_request");
    return C("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return N(e, ["uuid", "editable"]), C("block", e);
  }
});
function it(e, t, r) {
  if (!Ue) return Promise.reject(new ye("Unsupported"));
  typeof r != "function" && s("Invalid_request");
  const n = k(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && s("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && s("Invalid_request");
  const a = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (a.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (a.text = n.text), n.flip === !0 && (a.flip = !0), typeof n.binding == "string" && (a.binding = n.binding), y(
    (l) => l.registerChrome(
      k(a),
      (c, h) => Je(c, async () => (await r(h), []))
    )
  );
}
function Zt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const a = t.title, l = t.uuid;
    if (typeof a == "string" && a.length > 0 && n.length === 2)
      return { kind: r, title: a };
    if (typeof l == "string" && n.length === 2) return { kind: r, uuid: l };
    s("Invalid_request");
  }
  if (r === "block") {
    const a = t.uuid;
    if (typeof a == "string" && n.length === 2) return { kind: r, uuid: a };
    s("Invalid_request");
  }
  if (r === "journal") {
    const a = t.date;
    if (typeof a == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(a))
      return { kind: r, date: a };
    s("Invalid_request");
  }
  s("Invalid_request");
}
const Fe = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Xt = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function _e(e, t) {
  return typeof t != "function" && s("Invalid_request"), Fe[e].push(t), Xt[e] ? Promise.resolve() : y(
    (r) => r.subscribeEvent(
      e,
      (n, a) => Je(n, async () => {
        const l = k(a);
        for (const c of Fe[e]) await c(l);
        return [];
      })
    )
  ).then(
    () => {
      Xt[e] = !0;
    },
    (r) => {
      const n = Fe[e].indexOf(t);
      throw n >= 0 && Fe[e].splice(n, 1), r;
    }
  );
}
const Jr = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], en = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Jt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  const r = t;
  for (const h of Object.keys(r))
    ["url", "method", "headers", "body"].includes(h) || s("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && s("Invalid_request"), F(r.url) > 2048 && s("Resource_limit");
  const a = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Jr.includes(a) || s("Invalid_request");
  const l = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && s("Invalid_request");
    const h = Object.entries(r.headers);
    h.length > 32 && s("Resource_limit");
    const E = /* @__PURE__ */ new Set();
    for (const [A, I] of h) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(A) || F(A) > 64 || typeof I != "string" || /[\u0000-\u001f\u007f]/.test(I)) && s("Invalid_request"), F(I) > 2048 && s("Resource_limit");
      const V = A.toLowerCase();
      (en.has(V) || E.has(V)) && s("Invalid_request"), E.add(V), l[A] = I;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && s("Invalid_request"), F(r.body) > 24 * 1024 && s("Resource_limit"));
  const c = { url: r.url, method: a, headers: l };
  return typeof r.body == "string" && (c.body = r.body), k(c);
}
function tn(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && s("Invalid_request"), Z({
    status: r.status,
    headers: ir(r.headers),
    body: r.body
  });
}
const Ze = /* @__PURE__ */ new Map();
let He = null;
function rn(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && s("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || s("Invalid_request");
    const a = t[n];
    typeof a != "function" && s("Invalid_request"), n === "onResponse" ? r.onResponse = a : n === "onChunk" ? r.onChunk = a : n === "onDone" ? r.onDone = a : r.onError = a;
  }
  return r;
}
async function nn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = Ze.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: ir(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (Ze.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (Ze.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function on() {
  if (!He) {
    const e = _e(
      "network",
      (t) => nn(t)
    );
    He = e, e.catch(() => {
      He === e && (He = null);
    });
  }
  return He;
}
function an(e, t) {
  const r = k(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((l) => !n.includes(l)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && s("Invalid_request"), (F(r.key) > 64 || F(r.title) > 128) && s("Resource_limit");
  const a = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (a.width = r.width), typeof r.height == "number" && (a.height = r.height), typeof r.chrome == "string" && (a.chrome = r.chrome), a;
}
async function At(e, t, r) {
  r !== void 0 && typeof r != "function" && s("Invalid_request");
  const n = an(e, t), a = n.key;
  await y((l) => l.registerSurface(n)), r !== void 0 && (await Ut(a, r), Bt.set(a, r));
}
function $(e, ...t) {
  const r = k([e, ...t]);
  return y((n) => n.graphSchema(r));
}
const at = /* @__PURE__ */ new Set();
function er(e) {
  typeof e != "function" && s("Invalid_request"), (!Le?.grantedCapabilities.includes("graph_read") || !Le.grantedCapabilities.includes("db_query")) && s("Permission_denied"), Fe.db.length || _e("db", async (r) => {
    for (const n of [...at])
      at.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return at.add(t), () => {
    at.delete(t);
  };
}
const Q = Z({
  ready: Lr,
  get baseInfo() {
    return Le || s("Invalid_request"), Le;
  },
  Editor: Z({
    getAllTags: () => $("getAllTags"),
    getAllProperties: () => $("getAllProperties"),
    getTagsByName: (e) => $("getTagsByName", e),
    getTag: (e) => $("getTag", b(e)),
    getTagObjects: (e) => $("getTagObjects", b(e)),
    getProperty: (e) => $("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return $("createTag", e, n);
      const a = k(r);
      Array.isArray(a) || s("Invalid_request"), a.length > 32 && s("Resource_limit");
      for (const l of a)
        (!l || typeof l != "object" || Array.isArray(l)) && s("Invalid_request"), Qe(l.name);
      return $("createTagWithProperties", e, n, a);
    },
    upsertProperty(e, t = {}, r = {}) {
      return $("upsertProperty", e, t, r);
    },
    removeProperty: (e) => $("removeProperty", e),
    addBlockTag(e, t) {
      return $("addBlockTag", b(e), b(t));
    },
    removeBlockTag(e, t) {
      return $("removeBlockTag", b(e), b(t));
    },
    addTagProperty(e, t) {
      return $("addTagProperty", b(e), b(t));
    },
    removeTagProperty(e, t) {
      return $("removeTagProperty", b(e), b(t));
    },
    addTagExtends(e, t) {
      return $("addTagExtends", b(e), b(t));
    },
    removeTagExtends(e, t) {
      return $("removeTagExtends", b(e), b(t));
    },
    setPropertyNodeTags(e, t) {
      return $("setPropertyNodeTags", b(e), t);
    },
    addPropertyValueChoices(e, t) {
      return $("addPropertyValueChoices", b(e), t.map(b));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return _e("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && s("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await y((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = b(e), a = Br(t), l = Rr(r);
      return y((c) => c.insertBatchBlock(n, a, l));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = b(e), a = me(t), l = Gt(r);
      return y(
        (c) => c.insertPageBlock(n, a, "prepend", l)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = b(e), a = me(t), l = Gt(r);
      return y(
        (c) => c.insertPageBlock(n, a, "append", l)
      );
    },
    patchBlockProperties(e, t) {
      const r = b(e), n = Ve(t, !0);
      return y((a) => a.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = b(e), n = Ve(t);
      return y((a) => a.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = b(e), a = me(t), l = k(r);
      (!l || typeof l != "object" || Array.isArray(l)) && s("Invalid_request");
      const { properties: c = {}, ...h } = l, E = Ve(c), A = kt(h);
      return y(
        (I) => I.createBlockWithProperties(n, a, A, E)
      );
    },
    getCurrentPageBlocksTree() {
      return y((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = b(e), n = jr(t);
      return y((a) => a.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = b(e);
      return y((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return y((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && s("Unsupported"), y((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = b(e);
      return y((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = b(e);
      return y((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = b(e);
      return y((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = b(e), a = b(t), l = k(r);
      return (!l || typeof l != "object" || Array.isArray(l) || Object.entries(l).some(
        ([c, h]) => !["before", "children"].includes(c) || typeof h != "boolean"
      ) || l.before && l.children) && s("Invalid_request"), y((c) => c.moveBlock(n, a, l));
    },
    createPage(e, t, r = {}) {
      const n = me(e), a = k(r);
      if (n.trim() || s("Invalid_request"), t !== void 0) {
        const l = k(t);
        (!l || typeof l != "object" || Array.isArray(l)) && s("Invalid_request"), Object.keys(l).length && s("Unsupported");
      }
      (!a || typeof a != "object" || Array.isArray(a)) && s("Invalid_request");
      for (const [l, c] of Object.entries(a))
        l === "customUUID" ? (typeof c != "string" && s("Invalid_request"), kt({ customUUID: c })) : l === "redirect" ? c !== !1 && s("Unsupported") : ["journal", "class", "schema"].includes(l) ? s("Unsupported") : s("Invalid_request");
      return y((l) => l.createPage(n, a));
    },
    renamePage(e, t) {
      const r = b(e), n = me(t);
      return n.trim() || s("Invalid_request"), y((a) => a.renamePage(r, n));
    },
    deletePage(e) {
      const t = b(e);
      return y((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = b(e);
      return y((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = b(e);
      return y((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await y((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await y((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => y((e) => e.getCurrentBlock()),
    getCurrentPage: () => y((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = Vt(t), n = b(e);
      return y(
        (a) => r ? a.getBlockTree(n) : a.getBlock(n)
      );
    },
    getPage(e, t) {
      Vt(t) && s("Unsupported");
      const r = b(e);
      return y((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = b(e);
      return y((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = b(e), a = me(t), l = kt(r);
      return y((c) => c.insertBlock(n, a, l));
    },
    updateBlock(e, t, r = {}) {
      const n = b(e), a = me(t), l = k(r);
      (!l || typeof l != "object" || Array.isArray(l)) && s("Invalid_request");
      for (const h of Object.keys(l))
        h === "schema" && s("Unsupported"), h !== "properties" && s("Invalid_request");
      const c = "properties" in l ? l.properties : {};
      (!c || typeof c != "object" || Array.isArray(c)) && s("Invalid_request"), Object.keys(c).length > 32 && s("Resource_limit");
      for (const [h, E] of Object.entries(c))
        Qe(h), E !== null && !["string", "number", "boolean"].includes(typeof E) && s("Unsupported");
      return y(
        (h) => h.updateBlock(
          n,
          a,
          c
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const a = b(e), l = Qe(t), c = k(r);
      if (c === null && s("Invalid_request"), Array.isArray(c) || n?.reset || n?.entityId) {
        const h = k(n ?? {});
        for (const [E, A] of Object.entries(h))
          (!["reset", "entityId"].includes(E) || typeof A != "boolean") && s("Invalid_request");
        return $(
          "assignProperty",
          a,
          l,
          Array.isArray(c) ? c : [c],
          h.reset ?? !1,
          h.entityId ?? !1
        );
      }
      return typeof c != "string" && typeof c != "number" && typeof c != "boolean" && s("Unsupported"), Ur(n, ["reset", "entityId"], !0), y((h) => h.upsertBlockProperty(a, l, c));
    },
    removeBlockProperty(e, t) {
      const r = b(e), n = Qe(t);
      return y((a) => a.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = b(e);
      return y((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return it("block-context-menu", e, t);
    }
  }),
  DB: Z({
    onChanged: er,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && s("Invalid_request"), er(({ blocks: r, txData: n, txMeta: a }) => {
        const l = r.find((c) => c.uuid === e);
        if (l) return t(l, n, a);
      });
    },
    q: Yt,
    datascriptQuery: Yt,
    querySimple: Hr
  }),
  state: Xr,
  ui: w,
  useSettingsSchema(e) {
    if (!Ue) return Promise.reject(new ye("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && s("Invalid_request");
    const t = e.map((r) => {
      const n = k(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && s("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && s("Invalid_request"), n;
    });
    return y((r) => r.useSettingsSchema(t));
  },
  Settings: Z({
    async all() {
      const e = await y((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && s("Invalid_request"), e;
    },
    async get(e) {
      const t = await y((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && s("Invalid_request");
      const r = k(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && s("Unsupported"), y((n) => n.updateSetting(e, r));
    }
  }),
  Network: Z({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Jt(e);
      return tn(await y((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Jt(e), n = rn(t);
      await on();
      const a = k(await y((c) => c.networkFetchStream(r)));
      (!a || typeof a != "object" || Array.isArray(a) || typeof a.streamId != "number" || !Number.isInteger(
        a.streamId
      )) && s("Invalid_request");
      const l = a.streamId;
      return Ze.set(l, n), Z({
        streamId: l,
        async cancel() {
          Ze.delete(l), await y((c) => c.networkCancelStream(l));
        }
      });
    }
  }),
  UI: Z({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && s("Invalid_request"), await y((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && s("Invalid_request");
      const a = await y((c) => c.showToast(e, n)), l = k(a);
      return typeof l.key == "string" ? l.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return At("panel", e, t);
    },
    async setTree(e, t) {
      const r = It(e);
      await Ut(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && s("Invalid_request"), At("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && s("Invalid_request"), At("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && s("Invalid_request"), await y((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && s("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && s("Invalid_request");
        (t.width < 0 || t.height < 0) && s("Invalid_request");
      }
      await y((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = It(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && s("Invalid_request"), await y((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = It(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && s("Invalid_request"), await y((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return _e("key", e);
    }
  }),
  App: Z({
    navigate(e) {
      return y((t) => t.navigate(Zt(e)));
    },
    openInSidebar(e) {
      return y((t) => t.openInSidebar(Zt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return y((e) => e.navigateBack());
    },
    navigateForward() {
      return y((e) => e.navigateForward());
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
    registerToolbarItem(e, t) {
      return it("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return it("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return it("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return _e("settings", e);
    },
    onThemeModeChanged(e) {
      return _e("theme", e);
    },
    onGraphChanged(e) {
      return _e("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return _e("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = k(await y((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && s("Invalid_request"), e;
    }
  }),
  Commands: Z({
    registerEditorCommand(e, t) {
      if (!Ue) return Promise.reject(new ye("Unsupported"));
      typeof t != "function" && s("Invalid_request");
      const r = k(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((a) => {
        const l = a.codePointAt(0);
        return l < 32 || l >= 127 && l <= 159;
      })) && s("Invalid_request"), (F(r.key) > 64 || F(r.label) > 128) && s("Resource_limit");
      const n = { key: r.key, label: r.label };
      return y(
        (a) => a.registerEditorCommand(
          n,
          (l) => Je(l, async () => {
            const c = await t();
            return k(c), c;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: Q });
Object.defineProperty(globalThis, "console", {
  value: Z({
    log: (...e) => Se("info", e),
    info: (...e) => Se("info", e),
    warn: (...e) => Se("warn", e),
    error: (...e) => Se("error", e),
    debug: (...e) => Se("debug", e)
  })
});
async function ur() {
  for (; ; ) {
    for (; Ne.size; ) await Promise.allSettled([...Ne]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Ne.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Je(e, t) {
  Be && s("Invalid_request"), Be = e;
  try {
    const r = await t();
    return Ot && (Ot = !1, lr()), await ur(), r;
  } finally {
    try {
      for (; Ge.length; ) {
        const r = Ge.shift();
        await y((n) => n.log(r.level, r.text));
      }
      if (je) {
        const r = je;
        je = 0, await y(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Ge.length = 0, Ct = 0, je = 0, Be = null;
    }
  }
}
async function En(e) {
  if (Ue && s("Invalid_request"), St) return [];
  Ue = !0;
  try {
    return await Je(e, async () => {
      Le = Nr(await y((r) => r.getPluginInfo())), St = !0;
      const t = [];
      for (const r of Et.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Le);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await ur(), [];
    });
  } catch (t) {
    for (const r of Et.splice(0))
      r.reject(t);
    throw t;
  } finally {
    Ue = !1;
  }
}
const dt = "abcdefgh", H = 56, ue = 30, cr = H * 8, Re = cr + ue * 2, sn = "#ebdcc0", ln = "#a8794f", un = "#d8b657", cn = "#f0a44b", fn = "#c85656", dn = "#6b4226", tr = "#7dd3fc", gn = "#182235", yn = "#334155", ct = "#e5edf7", Oe = "#91a0b5", hn = "#f8fafc", pn = "#101827", S = new xr(), ke = Q.state(0), de = Q.state(null), he = Q.state(null), Ee = Q.state("white"), ge = Q.state("ai"), J = Q.state("White to move. Select a piece to see its legal moves."), fr = Q.state(0), le = { scale: 1, offsetX: 0, offsetY: 0 }, vn = {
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
}, Pt = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
function De(e) {
  return e === "w" ? "White" : "Black";
}
function bn(e, t) {
  return e >= 0 && e < 8 && t >= 0 && t < 8;
}
function rr(e, t) {
  return `${dt[e]}${t + 1}`;
}
function mn(e) {
  const t = dt.indexOf(e[0]), r = Number(e[1]) - 1;
  return Ee.value === "white" ? { file: t, row: 7 - r } : { file: 7 - t, row: r };
}
function dr(e, t) {
  return bn(e, t) ? Ee.value === "white" ? rr(e, 7 - t) : rr(7 - e, t) : null;
}
function _n(e) {
  const t = mn(e);
  return { x: ue + t.file * H + H / 2, y: ue + t.row * H + H / 2 };
}
function gt(e) {
  return e ? S.moves({ verbose: !0, square: e }) : S.moves({ verbose: !0 });
}
function wn(e) {
  for (const t of S.board())
    for (const r of t)
      if (r?.type === "k" && r.color === e) return r.square;
  return null;
}
function yt() {
  if (S.in_checkmate()) {
    const r = S.turn() === "w" ? "Black" : "White";
    J.value = `Checkmate. ${r} wins. Start a new game or undo to review.`;
    return;
  }
  if (S.in_stalemate()) {
    J.value = "Stalemate. The game is drawn.";
    return;
  }
  if (S.in_draw()) {
    J.value = "Draw by insufficient material, repetition, or the fifty-move rule.";
    return;
  }
  const e = S.in_check() ? " — check." : ".", t = ge.value === "ai" && S.turn() === "w" ? "Your move as White" : `${De(S.turn())} to move`;
  J.value = `${t}${e}`;
}
function kn() {
  const e = gt();
  if (!e.length) return null;
  let t = e[0], r = -1 / 0;
  for (const n of e) {
    const a = dt.indexOf(n.to[0]), l = Number(n.to[1]) - 1;
    let h = (7 - (Math.abs(a - 3.5) + Math.abs(l - 3.5))) * 3;
    n.captured && (h += Pt[n.captured] * 1.2 - Pt[n.piece] * 0.08), n.promotion && (h += Pt[n.promotion] * 0.9), n.san.includes("#") ? h += 1e5 : n.san.includes("+") && (h += 120), (n.flags.includes("k") || n.flags.includes("q")) && (h += 60), h > r && (r = h, t = n);
  }
  return t;
}
function gr() {
  if (de.value = null, he.value = null, ke.value += 1, !S.game_over() && ge.value === "ai" && S.turn() === "b") {
    const e = kn();
    e && (S.move({ from: e.from, to: e.to, promotion: e.promotion }), ke.value += 1);
  }
  yt();
}
function In(e, t) {
  const r = gt(e).filter((l) => l.to === t);
  if (!r.length) {
    J.value = "That destination is not legal for the selected piece.";
    return;
  }
  if (r.filter((l) => l.promotion).length) {
    he.value = { from: e, to: t }, J.value = "Choose the promotion piece in the side panel.", ke.value += 1;
    return;
  }
  const a = r[0];
  S.move({ from: a.from, to: a.to }), gr();
}
function st(e) {
  const t = he.value;
  if (t)
    try {
      S.move({ from: t.from, to: t.to, promotion: e }), gr();
    } catch {
      he.value = null, yt();
    }
}
function An(e) {
  if (S.game_over() || he.value || ge.value === "ai" && S.turn() !== "w") return;
  const t = S.get(e), r = de.value;
  if (r) {
    if (r === e) {
      de.value = null, yt();
      return;
    }
    if (gt(r).some((n) => n.to === e)) {
      In(r, e);
      return;
    }
  }
  if (t && t.color === S.turn()) {
    de.value = e, J.value = `${De(t.color)} ${t.type.toUpperCase()} selected on ${e}. Legal destinations are marked.`, ke.value += 1;
    return;
  }
  r && (J.value = "That destination is not legal for the selected piece.");
}
function nr(e = ge.value) {
  ge.value = e, S.reset(), de.value = null, he.value = null, ke.value += 1, J.value = e === "ai" ? "White to move. Select a piece to see its legal moves." : "White to move. Local two-player game.";
}
function Pn() {
  if (he.value) {
    he.value = null, yt();
    return;
  }
  const e = S.history({ verbose: !0 });
  if (!e.length) {
    J.value = "There is no move to undo.";
    return;
  }
  const t = e[e.length - 1], r = ge.value === "ai" && t.color === "b" && e.length >= 2 ? 2 : 1;
  for (let n = 0; n < r; n += 1) S.undo();
  de.value = null, ke.value += 1, J.value = `Undid ${r === 2 ? "the last round" : "the last move"}. ${De(S.turn())} to move.`;
}
function qn(e) {
  const t = e;
  if (!t || typeof t.x != "number" || typeof t.y != "number") return null;
  const r = le.scale || 1, n = t.x / r, a = t.y / r, l = Math.floor((n - ue) / H), c = Math.floor((a - ue) / H);
  return dr(l, c);
}
async function Sn() {
  try {
    const t = (await Q.App.getHostInfo())?.viewport, r = typeof t?.width == "number" && t.width > 0 ? t.width : 1150, n = typeof t?.height == "number" && t.height > 0 ? t.height : 760, a = Math.max(120, r - 330), l = Math.max(180, n - 16), c = Math.max(0.24, Math.min(1.08, Math.min(a / Re, l / Re)));
    le.scale = c, le.offsetX = 12 + Math.max(0, (a - Re * c) / 2), le.offsetY = 8 + Math.max(0, (l - Re * c) / 2);
  } catch {
    le.scale = 0.9, le.offsetX = 20, le.offsetY = 8;
  }
  fr.value += 1;
}
function fe(e, t, r = "outline", n = e) {
  return w.button({
    label: n,
    variant: r,
    onPress: t,
    children: [
      w.row({ paddingHorizontal: 11, paddingVertical: 7, main: "center", cross: "center" }, [
        w.text({ content: e, size: 12, weight: r === "primary" ? 700 : 550 })
      ])
    ]
  });
}
function qt(e, t) {
  return w.row({ main: "space-between", cross: "center" }, [
    w.text({ content: e, size: 12, color: Oe }),
    w.text({ content: t, size: 12, weight: 650, color: ct })
  ]);
}
Q.ready(async () => {
  async function e() {
    await Sn(), await Q.UI.setPopupVisible("main", !0);
  }
  await Q.App.registerToolbarItem(
    { key: "chess-game", label: "Open Chess", icon: "grid-4x4" },
    e
  ), await Q.App.registerCommandPalette(
    { key: "chess-game-open", label: "Chess: open game" },
    e
  ), await Q.UI.popup({ key: "main", title: "Chess", width: 1, height: 1, chrome: "frameless" }, () => {
    ke.value, fr.value;
    const t = le.scale, r = (_) => _ * t, n = (_) => Math.max(1, Math.round(r(_))), a = (_) => {
      const q = _n(_);
      return { x: r(q.x), y: r(q.y) };
    }, l = [
      w.positioned({
        key: "board-surface",
        x: 0,
        y: 0,
        child: w.column({ width: n(Re), height: n(Re), background: "#5b3822", borderColor: dn, borderWidth: n(2), cornerRadius: n(12) }, [])
      })
    ], c = S.turn(), h = de.value ? gt(de.value) : [], E = /* @__PURE__ */ new Map();
    for (const _ of h) {
      const q = E.get(_.to) ?? [];
      q.push(_), E.set(_.to, q);
    }
    const A = S.history({ verbose: !0 }), I = A.length ? A[A.length - 1] : null, V = S.in_check() ? wn(c) : null;
    for (let _ = 0; _ < 8; _ += 1)
      for (let q = 0; q < 8; q += 1) {
        const D = dr(q, _);
        if (!D) continue;
        const K = S.get(D), Ce = r(ue + q * H), et = r(ue + _ * H);
        let Ie = (q + _) % 2 === (Ee.value === "white" ? 0 : 1) ? sn : ln;
        I && (I.from === D || I.to === D) && (Ie = un), de.value === D && (Ie = cn), V === D && (Ie = fn), l.push(w.positioned({
          key: `square-${D}`,
          x: Ce,
          y: et,
          child: w.column({ width: n(H), height: n(H), main: "center", cross: "center", background: Ie }, K ? [
            w.text({
              content: vn[`${K.color}${K.type}`],
              size: n(34),
              weight: 700,
              color: K.color === "w" ? hn : pn
            })
          ] : [])
        }));
      }
    for (const [_, q] of E) {
      const D = a(_), K = !!S.get(_) || q.some((Ce) => Ce.flags.includes("e"));
      l.push(w.positioned({
        key: `dest-${_}`,
        x: D.x - r(K ? 19 : 8),
        y: D.y - r(K ? 19 : 8),
        child: w.circle({
          diameter: n(K ? 38 : 16),
          fill: K ? "#00000000" : "#38bdf899",
          stroke: K ? tr : "#0f766e",
          strokeWidth: K ? n(3) : 1
        })
      }));
    }
    for (let _ = 0; _ < 8; _ += 1) {
      const q = Ee.value === "white" ? _ : 7 - _;
      l.push(w.positioned({
        key: `file-${_}`,
        x: r(ue + _ * H + H / 2 - 4),
        y: r(ue + cr + 6),
        child: w.text({ content: dt[q], size: n(10), weight: 700, color: "#d6c4a8" })
      }));
      const D = Ee.value === "white" ? 8 - _ : _ + 1;
      l.push(w.positioned({
        key: `rank-${_}`,
        x: r(9),
        y: r(ue + _ * H + H / 2 - 6),
        child: w.text({ content: String(D), size: n(10), weight: 700, color: "#d6c4a8" })
      }));
    }
    const G = A.slice(-8).reverse().map((_, q) => {
      const D = A.length - q;
      return w.row({ gap: 8, main: "space-between" }, [
        w.text({ content: `${D}. ${De(_.color)}`, size: 12, color: ct }),
        w.text({ content: _.san, size: 12, weight: 650, color: Oe, mono: !0 })
      ]);
    }), re = he.value ? [
      w.text({ content: "Promote to", size: 11, weight: 700, color: Oe }),
      w.row({ gap: 8, flexWrap: !0 }, [
        fe("Queen", () => st("q"), "primary"),
        fe("Rook", () => st("r"), "outline"),
        fe("Bishop", () => st("b"), "outline"),
        fe("Knight", () => st("n"), "outline")
      ])
    ] : [], X = w.column({ gap: 12, padding: 16, width: 272, background: gn, borderColor: yn, borderWidth: 1, cornerRadius: 16 }, [
      w.row({ main: "space-between", cross: "center" }, [
        w.text({ content: "Chess", size: 21, weight: 750, color: ct }),
        w.text({ content: ge.value === "ai" ? "vs computer" : "two players", size: 11, color: tr })
      ]),
      w.text({ content: J.value, size: 13, color: S.game_over() ? "#fda4af" : ct, lineHeight: 19 }),
      w.column({ gap: 7 }, [
        qt("Turn", S.game_over() ? "Finished" : De(S.turn())),
        qt("Half moves", String(A.length)),
        qt("Check", S.in_check() ? De(S.turn()) : "—")
      ]),
      ...re,
      w.row({ gap: 8, flexWrap: !0 }, [
        fe("New game", () => nr(), "primary"),
        fe("Undo", Pn, "outline"),
        fe("Flip", () => {
          Ee.value = Ee.value === "white" ? "black" : "white", ke.value += 1;
        }, "outline"),
        fe(ge.value === "ai" ? "Two players" : "Vs computer", () => nr(ge.value === "ai" ? "local" : "ai"), "outline", "Switch game mode")
      ]),
      w.column({ gap: 7 }, [
        w.text({ content: "Latest moves", size: 11, weight: 700, color: Oe }),
        ...G.length ? G : [w.text({ content: "No moves yet.", size: 12, color: Oe })]
      ]),
      w.text({ content: "Select a piece to mark its legal moves. Dots are quiet moves; blue rings are captures.", size: 11, color: Oe, lineHeight: 16 }),
      fe("Close", () => void Q.UI.setPopupVisible("main", !1), "outline", "Close Chess")
    ]);
    return w.overlay([
      w.canvas({
        children: l,
        background: "#1f2937",
        offsetX: le.offsetX,
        offsetY: le.offsetY,
        scale: 1,
        onPointer: (_) => {
          const q = _, D = qn(_);
          q?.type === "up" && D && An(D);
        }
      }),
      w.align({ alignment: "top-trailing", child: w.column({ padding: 18 }, [X]) })
    ]);
  });
});
export {
  En as run
};
