/* In your head, or pencil and paper?
   A concept is one or the other (paper: true where it is defined; every word problem is paper). Listed here are the
   concepts where the answer depends on the level: one letter for the easy, medium and hard level, h = in your head,
   p = pencil and paper. The rule used to sort them:
   - in your head: a fact (the tables to 12 × 12, also with zeros on the end), reading a picture, a clock or a graph,
     or a step anyone would call mental math (add or take away one digit or a round number, two digits and two
     digits, double, halve, shift the zeros, the friend of 100, round and adjust, two digits times one digit), at
     most three moves with one number to hold;
   - pencil and paper: a written method, two or more results that have to be kept and put together, a list to put
     in order or count, or numbers too big to hold. A product or square that is only quick when you know its trick
     is not mental math (Yan, 12/30/2026: "55 x 11 is not a mental math question", "928 x 11 is not mental math"):
     the trick is taught and the work goes on paper. So no bare two digits times two digits, three digits times
     anything, or square past 12 × 12 in your head, and no three digits plus or minus two or three digits when a
     column carries and no rounding removes the carry.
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
  m_x5half: 'hhp', m_x25: 'hhp', m_halve8: 'hpp', c_x99: 'hhp', a_friend1000: 'hpp', a_thousands: 'hhp',
  t_convert: 'hhp', f_of: 'hhp', f_addlike: 'hhp', fa_factors: 'hhp', fa_multiples: 'hhp', fa_prime: 'hhp',
  g_custom: 'hhp', g_angles: 'hpp',
  /* grade 5 */
  m_x11big: 'ppp', m_x99: 'hpp', m_x15: 'ppp', m_div5: 'hhp', m_x50: 'hhp', m_x37: 'ppp', m_div9: 'hhp',
  p_triangle: 'hhp', fa_div39: 'hhp', fa_div46: 'hhp', fa_root: 'hpp',
  /* grade 6 */
  m_teens: 'ppp', m_cross: 'ppp', m_end1: 'ppp', m_x125: 'ppp', m_x75: 'ppp',
  p_gauss: 'ppp', p_evensum: 'hpp', p_oddsum: 'hpp', x_distribute: 'hpp', f_rate: 'hhp', n_neg: 'hhp',
  /* grades 7 and 8 */
  f_tip: 'hpp', f_discount: 'hpp', f_twopct: 'hpp', f_constk: 'hpp', m_nearsq: 'ppp', w_sqrt4: 'hpp',
  d_countways: 'hpp', d_trend: 'hpp', p_geo: 'hph',
  /* high school */
  x_matvec: 'hhp', d_normal: 'hhp', d_condformula: 'hhp', d_predict: 'hhp', g_density: 'ppp',
  /* 12/30/2026, later the same day (version 17.0). Yan: "928 x 11 is not mental math". A product or a square that is
     only quick when you know its trick is not mental math: the trick is taught, and the work goes on paper.
     So no two digits times two digits in your head, no three digits times anything, no squares past 12 × 12. */
  m_x11: 'hhp', m_x101: 'ppp', m_end10: 'ppp', m_near100: 'ppp', m_diffsq: 'ppp', m_sq5: 'ppp', m_sq50: 'ppp',
  fa_div8: 'ppp', fa_div11: 'hhp', w_cbrt: 'ppp', p_reverse: 'hpp'
});
/* Levels that hold both kinds: the problem's own numbers decide. Each test gets the finished problem and its level
   and answers true when this one needs paper. They read the numbers from the problem's text, so nothing about how
   a problem is drawn changes: an old seed still makes the same problem, only its label can differ. */
const nums = p => (String(p.text).replace(/<[^>]+>/g, ' ').replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number);
const carries = (a, b) => { for (; a > 0 && b > 0; a = Math.floor(a / 10), b = Math.floor(b / 10)) if (a % 10 + b % 10 > 9) return true; return false; };
const times = p => /×/.test(p.text);
const big = n => +String(n).replace(/0+$/, '') > 12;
C.heavy({
  /* count up: fine when the two numbers are close (1,005 − 985), paper when they are far apart (502 − 279) */
  a_countup: (p, d) => { const n = nums(p); return d >= 2 && n.length >= 2 && Math.abs(n[0] - n[1]) > 30; },
  /* half of 370 is 150 and 35; half of 316 is three halves to keep */
  f_half: (p, d) => { const m = /half of\s+([\d,]+)/i.exec(String(p.text).replace(/<[^>]+>/g, ' ')), n = m ? +m[1].replace(/,/g, '') : 0; return d >= 2 && n >= 100 && n % 10 !== 0; },
  /* a missing number: three digits and two (or three) with a carry, and not from a round hundred */
  x_missing: (p, d) => { if (d < 2 || times(p) || /÷/.test(p.text)) return false; const n = nums(p).slice(0, 2).concat(+p.ans).sort((a, b) => a - b); return n.length === 3 && n[2] >= 100 && n[2] % 100 !== 0 && n[0] >= 10 && carries(n[0], n[1]); },
  /* the gaps to 10 are facts; 18 × 19 is not */
  m_gaps10: (p, d) => { const n = nums(p); return d >= 2 && times(p) && Math.max(n[0], n[1]) > 12; },
  /* 4 × 25 and 12 × 25 are facts and quarters; 16 × 25 and 38 × 25 are two digits times two digits */
  m_x25: p => { const n = nums(p); return times(p) && n.length >= 2 && big(n[0]) && big(n[1]); },
  /* 5 × 16 = 10 × 8 and 8 × 35 = 4 × 70 are one digit times two; 25 × 14 and 35 × 12 are two digits times two */
  m_dblhalf: p => { const n = nums(p); return times(p) && n.length >= 2 && big(n[0]) && big(n[1]); }
});
/* Trick skills that carry a Common Core code. Yan, 12/30/2026: "these little tricks should be taught as they are
   introduced". The placement check used to ask them cold (a medium and a hard problem of Times 11 with carrying is a
   55 × 11 and a 928 × 11) and mark them known without a lesson. Now they behave like the other extras: never in a
   placement check, never marked known by one, always opened by their lesson. */
C.shortcuts(['m_x5half', 'm_dblhalf', 'm_x25', 'm_x99', 'm_div5', 'm_x15', 'm_x11big', 'm_teens']);
})(typeof module !== 'undefined' && module.exports ? require('../core.js') : window.MWC);
