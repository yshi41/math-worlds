/* In your head, or pencil and paper?
   A concept is one or the other (paper: true where it is defined; every word problem is paper). Listed here are the
   concepts where the answer depends on the level: one letter for the easy, medium and hard level, h = in your head,
   p = pencil and paper. The rule used to sort them:
   - in your head: a fact (the tables to 12 × 12, also with zeros on the end), reading a picture, a clock or a graph,
     or a shortcut where every move is one easy thing (add or take away one digit or a round number, two digits and
     two digits, double, halve, shift the zeros, the friend of 100) and there are at most three moves with one
     number to hold;
   - pencil and paper: a written method, two or more results that have to be kept and put together, a list to put
     in order or count, or numbers too big to hold. Two digits times two digits is paper unless the answer's digits
     write themselves (43 × 11 = 4 7 3 with no carry, 35 × 35 = 12|25, 43 × 37 = 1,600 − 9). So are three digits
     times one digit, and three digits plus or minus two or three digits when a column carries and no shortcut
     removes the carry. 55 × 11 is paper: 550 + 55 has a carry (Yan, 12/30/2026).
     A word problem is always paper: draw it or write the number sentence.
   Where one level holds both kinds, heavy() at the end of this file sorts its problems one by one.
   The game shows the mode on every problem, so a child knows before starting whether to pick up the pencil. */
(function (C) {
'use strict';
C.modes({
  /* marked paper where they are defined, but the easy (and sometimes medium) level is quick in your head */
  n_intadd: 'hhh', n_intsub: 'hhh', n_intmul: 'hhh',
  t_ampm: 'hpp',
  c_change5: 'hpp', c_budget: 'hhp', c_unit: 'hpp',
  f_decmul: 'hhp', f_divdec: 'hpp', f_pctchange: 'hpp', f_interest: 'hpp', f_pcterror: 'hpp',
  fa_gcf: 'hpp', fa_lcm: 'hpp', fa_primefact: 'hpp',
  g_volume: 'hpp', g_circle: 'hhh', g_convrate: 'hhp', g_scale: 'hpp',
  x_onestep: 'hhp', x_combine: 'hpp', x_ineq: 'hpp', x_rate: 'hhp',
  w_rules: 'hhp', w_sci: 'hpp',
  d_prob: 'hpp', d_complement: 'hpp', d_indep: 'hpp',
  /* shortcuts and picture reading that are in your head at first, but need writing at the harder levels */
  a_list: 'hhp',
  d_mean: 'hpp', d_sample: 'ppp', d_expect7: 'hhp', d_experiment: 'hpp', d_dotplot: 'hhp',
  g_areasplit: 'hhp', g_pairs: 'hhp', g_transversal: 'hhp', g_extangle: 'hhp',
  x_ratexpr: 'hhp', x_rates2: 'ppp', x_cross: 'hhp',
  f_undopct: 'hhp',
  fa_div7: 'hpp',
  w_fermi: 'hpp',
  /* 12/30/2026: shortcuts that were all in your head, but whose harder numbers need paper (version 16.8).
     grade 2 */
  a_split: 'hhp', a_subsplit: 'hhp', a_regroup: 'hhp', a_fives: 'hhp', g_shapecount: 'hhp',
  /* grade 3 */
  g_massvol: 'hhp', d_bar: 'hhp',
  /* grade 4 */
  m_x5half: 'hhp', m_x25: 'hhp', m_halve8: 'hhp', c_x99: 'hhp', a_friend1000: 'hpp', a_thousands: 'hhp',
  t_convert: 'hhp', f_of: 'hhp', f_addlike: 'hhp', fa_factors: 'hhp', fa_multiples: 'hhp', fa_prime: 'hhp',
  g_custom: 'hhp', g_angles: 'hpp',
  /* grade 5 */
  m_x11big: 'ppp', m_x99: 'hpp', m_x15: 'ppp', m_div5: 'hhp', m_x50: 'hhp', m_x37: 'hhp', m_div9: 'hhp',
  p_triangle: 'hhp', fa_div39: 'hhp', fa_div46: 'hhp', fa_root: 'hpp',
  /* grade 6 */
  m_teens: 'ppp', m_cross: 'ppp', m_end1: 'hpp', m_x125: 'hpp', m_x75: 'hpp',
  p_gauss: 'ppp', p_evensum: 'hpp', p_oddsum: 'hhp', x_distribute: 'hpp', f_rate: 'hhp', n_neg: 'hhp',
  /* grades 7 and 8 */
  f_tip: 'hpp', f_discount: 'hpp', f_twopct: 'hpp', f_constk: 'hpp', m_nearsq: 'hph', w_sqrt4: 'hhp',
  d_countways: 'hpp', d_trend: 'hpp', p_geo: 'hph',
  /* high school */
  x_matvec: 'hhp', d_normal: 'hhp', d_condformula: 'hhp', d_predict: 'hhp', g_density: 'ppp'
});
/* Levels that hold both kinds: the problem's own numbers decide. Each test gets the finished problem and its level
   and answers true when this one needs paper. They read the numbers from the problem's text, so nothing about how
   a problem is drawn changes: an old seed still makes the same problem, only its label can differ. */
const nums = p => (String(p.text).replace(/<[^>]+>/g, ' ').replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number);
const carries = (a, b) => { for (; a > 0 && b > 0; a = Math.floor(a / 10), b = Math.floor(b / 10)) if (a % 10 + b % 10 > 9) return true; return false; };
const times = p => /×/.test(p.text);
C.heavy({
  /* count up: fine when the two numbers are close (1,005 − 985), paper when they are far apart (502 − 279) */
  a_countup: (p, d) => { const n = nums(p); return d >= 2 && n.length >= 2 && Math.abs(n[0] - n[1]) > 30; },
  /* half of 370 is 150 and 35; half of 316 is three halves to keep */
  f_half: (p, d) => { const m = /half of\s+([\d,]+)/i.exec(String(p.text).replace(/<[^>]+>/g, ' ')), n = m ? +m[1].replace(/,/g, '') : 0; return d >= 2 && n >= 100 && n % 10 !== 0; },
  /* a missing number: three digits and two (or three) with a carry, and not from a round hundred */
  x_missing: (p, d) => { if (d < 2 || times(p) || /÷/.test(p.text)) return false; const n = nums(p).slice(0, 2).concat(+p.ans).sort((a, b) => a - b); return n.length === 3 && n[2] >= 100 && n[2] % 100 !== 0 && n[0] >= 10 && carries(n[0], n[1]); },
  /* 43 × 11 writes itself; 12 × 17 is two results to add */
  m_x11: (p, d) => { const n = nums(p); return d >= 2 && times(p) && n.length >= 2 && n[0] !== 11 && n[1] !== 11 && Math.max(n[0], n[1]) > 12; },
  /* ×25: a multiple of 4 gives a whole number of hundreds (32 × 25 = 8 hundreds); 38 × 25 does not */
  m_x25: (p, d) => { const n = nums(p), o = n[0] === 25 ? n[1] : n[0]; return d === 1 && times(p) && o > 12 && o % 4 !== 0 && o % 10 !== 0; },
  /* the gaps to 10 are facts; 18 × 19 is not */
  m_gaps10: (p, d) => { const n = nums(p); return d >= 2 && times(p) && Math.max(n[0], n[1]) > 12; },
  /* up to 37 × 36 is 111 times a table fact (36 ÷ 3 = 12, so 1,332); 37 × 48 is 111 × 16 */
  m_x37: (p, d) => { const n = nums(p); return d === 1 && times(p) && Math.max(n[0], n[1]) > 37; },
  /* 72 × 78 = 56|16 and 103 × 107 = 110|21; 138 × 132 needs 13 × 14 first */
  m_end10: (p, d) => { const n = nums(p); return d >= 2 && times(p) && Math.max(n[0], n[1]) >= 120; },
  /* 115 squared = 132|25; 165 squared needs 16 × 17 first */
  m_sq5: (p, d) => d >= 2 && nums(p)[0] >= 125,
  /* 46 × 101 = 4646 and 715 × 1,001 = 715715 write themselves; 842 × 101 = 84,200 + 842 has a carry */
  m_x101: p => { const n = nums(p); return times(p) && n.length >= 2 && (n[0] === 101 ? n[1] : n[1] === 101 ? n[0] : 0) >= 100; },
  /* both above 100 (109 × 102 = 111|18) or both below (96 × 99 = 95|04) write themselves; 107 × 97 is 10,400 − 21 */
  m_near100: p => { const n = nums(p); return times(p) && n.length >= 2 && (n[0] - 100) * (n[1] - 100) < 0; },
  /* around a middle: 43 × 37 = 1,600 − 9 when the middle is a round ten; 29 × 41 has 35 in the middle */
  m_diffsq: (p, d) => { const n = nums(p); if (!times(p) || n.length < 2) return false; const mid = (n[0] + n[1]) / 2; return mid % 10 !== 0 || Math.abs(n[0] - n[1]) > 24; }
});
})(typeof module !== 'undefined' && module.exports ? require('../core.js') : window.MWC);
