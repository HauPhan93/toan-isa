/* "Đấu toán" (user, 2026-12-26): the child and ISA solve the same ten questions side by side. The app learns how long this
 * child usually needs, and ISA goes 10–15 % quicker than that: the child wins by beating their own usual pace.
 *
 *   How the pace is learnt, for each grade and term apart (S.duel.g['3-1']):
 *     f    the child's seconds ÷ the expected seconds of a question (its `t` below), over all kinds
 *     sk   the same for each kind: { id: [ratio, times seen] } — a child quick at adding but slow at tables gets ISA to match
 *   The first ten questions of a grade and term are a warm-up without a race: they only measure.
 *   After every race the pace moves a fifth of the way to the new one, so getting better is rewarded for several races, and it
 *   never gets more than 8 % slower at once, so going slow on purpose does not pay.
 *   ISA's lead: 12 % at first, 10 % after a loss, 15 % after a win.
 *   Three losses in a row, ISA 20 % or more ahead on average (user, 2026-12-26: "thua quá 3-4 lần mà ở khoảng cách quá xa hãy tự
 *   điều chỉnh lại"): the pace is set at once to what the child really did in those races, and ISA is 10 % ahead of that.
 *   A wrong answer costs time only: a 2 s wait, then again; after two misses the answer is shown and typed.
 *   The clock stops while the app is hidden. A win gives a cup and WIN_STARS ⭐ (user, 2026-12-26: "Thêm sao"); a loss or the
 *   warm-up gives none. The questions also count for the day's goal.
 */
(function () {
  'use strict';
  const U = window.U, N = 10, WIN_STARS = 5;
  let api = null;
  const L = (vi, en) => api ? api.tx(vi, en) : vi;
  const f = (x, d) => U.fmt(x, d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cmp = (a, b) => (a < b ? 0 : a > b ? 1 : 2), SIGNS = ['<', '>', '='];

  /* ---- the questions: [id, name, English name, seconds expected, (r, one) → [text, answer]] ----
   * r(a, b) = a whole number from a to b; one(...) = one of these. In the text "?" is the empty box and {a/b} a fraction.
   * An answer {c: n} is one of < > =. Order: SGK Kết nối tri thức, by term. */
  const BANK = {
    '1-1': [
      ['add10', 'Cộng trong phạm vi 10', 'Adding within 10', 5, r => { const c = r(3, 10), a = r(1, c - 1); return [`${a} + ${c - a} = ?`, c]; }],
      ['sub10', 'Trừ trong phạm vi 10', 'Taking away within 10', 5.5, r => { const c = r(3, 10), a = r(1, c - 1); return [`${c} - ${a} = ?`, c - a]; }],
      ['miss10', 'Tìm số còn thiếu trong phép cộng', 'The missing number in a sum', 6.5, r => { const c = r(4, 10), a = r(1, c - 1); return [`${a} + ? = ${c}`, c - a]; }],
      ['missub10', 'Tìm số còn thiếu trong phép trừ', 'The missing number in a subtraction', 7.5, r => { const c = r(4, 10), a = r(1, c - 1); return [`${c} - ? = ${a}`, c - a]; }],
      ['three10', 'Cộng ba số', 'Adding three numbers', 7.5, r => { const a = r(1, 4), b = r(1, 3), c = r(1, 3); return [`${a} + ${b} + ${c} = ?`, a + b + c]; }],
      ['cmp10', 'So sánh hai số', 'Comparing two numbers', 4, r => { const a = r(0, 10), b = r(0, 10); return [`${a} ? ${b}`, { c: cmp(a, b) }]; }],
      ['seq10', 'Số còn thiếu trong dãy số', 'The missing number in a row', 5.5, r => { const a = r(0, 7); return [`${a}, ${a + 1}, ?, ${a + 3}`, a + 2]; }],
      ['cmpsum10', 'So sánh phép tính với một số', 'Comparing a sum with a number', 7.5, r => { const a = r(1, 5), b = r(1, 5), c = clamp(a + b + r(-1, 1), 0, 10); return [`${a} + ${b} ? ${c}`, { c: cmp(a + b, c) }]; }],
    ],
    '1-2': [
      ['tens', 'Cộng, trừ các số tròn chục', 'Adding and taking away tens', 6, r => { const a = r(2, 8), b = r(1, a - 1); return r(0, 1) ? [`${(a - b) * 10} + ${b * 10} = ?`, a * 10] : [`${a * 10} - ${b * 10} = ?`, (a - b) * 10]; }],
      ['comp', 'Số gồm mấy chục, mấy đơn vị', 'Tens and ones', 7, r => { const a = r(1, 9), b = r(1, 9); return [L(`${a} chục và ${b} đơn vị là số ?`, `${a} tens and ${b} ones make ?`), a * 10 + b]; }],
      ['add21', 'Cộng số có hai chữ số với số có một chữ số', 'Two digits plus one digit', 7, r => { const t = r(1, 9), a = r(1, 8), b = r(1, 9 - a); return [`${t * 10 + a} + ${b} = ?`, t * 10 + a + b]; }],
      ['sub21', 'Trừ số có hai chữ số cho số có một chữ số', 'Two digits minus one digit', 7.5, r => { const t = r(1, 9), a = r(2, 9), b = r(1, a); return [`${t * 10 + a} - ${b} = ?`, t * 10 + a - b]; }],
      ['add22', 'Cộng hai số có hai chữ số', 'Adding two-digit numbers', 9.5, r => { const t = r(1, 7), s = r(1, 9 - t), a = r(1, 8), b = r(1, 9 - a); return [`${t * 10 + a} + ${s * 10 + b} = ?`, (t + s) * 10 + a + b]; }],
      ['sub22', 'Trừ hai số có hai chữ số', 'Subtracting two-digit numbers', 10, r => { const t = r(3, 9), s = r(1, t - 1), a = r(2, 9), b = r(1, a); return [`${t * 10 + a} - ${s * 10 + b} = ?`, (t - s) * 10 + a - b]; }],
      ['cmp100', 'So sánh số có hai chữ số', 'Comparing two-digit numbers', 5, r => { const a = r(11, 98), b = r(0, 2) ? clamp(a + r(-9, 9), 10, 99) : (a % 10) * 10 + Math.floor(a / 10) || a; return [`${a} ? ${b}`, { c: cmp(a, b) }]; }],
      ['seq100', 'Số còn thiếu trong dãy số', 'The missing number in a row', 7, r => { const a = r(11, 95); return [`${a}, ${a + 1}, ?, ${a + 3}`, a + 2]; }],
    ],
    '2-1': [
      ['add20', 'Cộng qua 10', 'Adding past 10', 6.5, r => { const a = r(3, 9), b = r(11 - a, 9); return [`${a} + ${b} = ?`, a + b]; }],
      ['sub20', 'Trừ qua 10', 'Taking away past 10', 7.5, r => { const c = r(11, 17), b = r(c - 9, 9); return [`${c} - ${b} = ?`, c - b]; }],
      ['miss20', 'Tìm số hạng', 'Finding the missing addend', 8.5, r => { const a = r(3, 9), b = r(11 - a, 9); return [`${a} + ? = ${a + b}`, b]; }],
      ['add21c', 'Cộng có nhớ với số có một chữ số', 'Adding one digit with carrying', 9, r => { const t = r(1, 8), a = r(2, 9), b = r(11 - a, 9); return [`${t * 10 + a} + ${b} = ?`, t * 10 + a + b]; }],
      ['sub21c', 'Trừ có nhớ với số có một chữ số', 'Subtracting one digit with borrowing', 10, r => { const t = r(2, 9), a = r(0, 8), b = r(a + 1, 9); return [`${t * 10 + a} - ${b} = ?`, t * 10 + a - b]; }],
      ['add22c', 'Cộng có nhớ trong phạm vi 100', 'Adding with carrying within 100', 12, r => { const t = r(1, 6), s = r(1, 8 - t), a = r(2, 9), b = r(11 - a, 9); return [`${t * 10 + a} + ${s * 10 + b} = ?`, (t + s) * 10 + a + b]; }],
      ['sub22c', 'Trừ có nhớ trong phạm vi 100', 'Subtracting with borrowing within 100', 13, r => { const t = r(3, 9), s = r(1, t - 2), a = r(0, 8), b = r(a + 1, 9); return [`${t * 10 + a} - ${s * 10 + b} = ?`, (t - s) * 10 + a - b]; }],
      ['near100', 'Số liền trước, số liền sau', 'The number just before or after', 7, r => { const a = r(11, 98); return r(0, 1) ? [L(`Số liền sau của ${a} là ?`, `The number just after ${a} is ?`), a + 1] : [L(`Số liền trước của ${a} là ?`, `The number just before ${a} is ?`), a - 1]; }],
      ['dm', 'Đổi đề-xi-mét và xăng-ti-mét', 'Decimetres and centimetres', 6.5, r => { const a = r(1, 9); return r(0, 1) ? [`${a} dm = ? cm`, a * 10] : [`${a * 10} cm = ? dm`, a]; }],
    ],
    '2-2': [
      ['mul25', 'Bảng nhân 2 và 5', 'Times tables of 2 and 5', 5.5, (r, one) => { const a = one(2, 5), b = r(2, 10); return [`${a} × ${b} = ?`, a * b]; }],
      ['div25', 'Bảng chia 2 và 5', 'Dividing by 2 and 5', 6.5, (r, one) => { const a = one(2, 5), b = r(2, 10); return [`${a * b} : ${a} = ?`, b]; }],
      ['hund', 'Cộng, trừ số tròn trăm', 'Adding and taking away hundreds', 7, r => { const a = r(3, 9), b = r(1, a - 1); return r(0, 1) ? [`${(a - b) * 100} + ${b * 100} = ?`, a * 100] : [`${a * 100} - ${b * 100} = ?`, (a - b) * 100]; }],
      ['comp3', 'Viết tổng thành số', 'From a sum to a number', 7.5, r => { const a = r(1, 9), b = r(1, 9), c = r(1, 9); return [`${a * 100} + ${b * 10} + ${c} = ?`, a * 100 + b * 10 + c]; }],
      ['cmp1000', 'So sánh số có ba chữ số', 'Comparing three-digit numbers', 6, r => { const a = r(110, 980), b = r(0, 4) ? clamp(a + r(-30, 30), 100, 999) : a; return [`${a} ? ${b}`, { c: cmp(a, b) }]; }],
      ['add3', 'Cộng trong phạm vi 1000', 'Adding within 1000', 13, r => { const a = r(1, 5), b = r(1, 8 - a), c = r(1, 5), d = r(1, 9 - c), e = r(1, 9), g = r(1, 9); return [`${a * 100 + c * 10 + e} + ${b * 100 + (d > 1 ? d - 1 : 0) * 10 + g} = ?`, a * 100 + c * 10 + e + b * 100 + (d > 1 ? d - 1 : 0) * 10 + g]; }],
      ['sub3', 'Trừ trong phạm vi 1000', 'Subtracting within 1000', 14, r => { const a = r(3, 9), b = r(1, a - 1), c = r(2, 9), d = r(1, c - 1), e = r(0, 9), g = r(1, 9); const x = a * 100 + c * 10 + e, y = b * 100 + d * 10 + g; return [`${x} - ${y} = ?`, x - y]; }],
      ['mdm', 'Đổi mét, đề-xi-mét, xăng-ti-mét', 'Metres, decimetres, centimetres', 7, (r, one) => { const a = r(2, 9); return one([`${a} m = ? dm`, a * 10], [`${a} m = ? cm`, a * 100], [`${a * 10} dm = ? m`, a]); }],
      ['mulk', 'Nhân rồi cộng', 'Multiply, then add', 9, (r, one) => { const a = one(2, 5), b = r(2, 9), c = r(1, 9); return [`${a} × ${b} + ${c} = ?`, a * b + c]; }],
    ],
    '3-1': [
      ['tab', 'Bảng nhân 3 đến 9', 'Times tables of 3 to 9', 5.5, r => { const a = r(3, 9), b = r(2, 9); return [`${a} × ${b} = ?`, a * b]; }],
      ['divtab', 'Bảng chia 3 đến 9', 'Dividing by 3 to 9', 6.5, r => { const a = r(3, 9), b = r(2, 9); return [`${a * b} : ${a} = ?`, b]; }],
      ['factor', 'Tìm thừa số', 'Finding the missing factor', 7.5, r => { const a = r(3, 9), b = r(2, 9); return [`${a} × ? = ${a * b}`, b]; }],
      ['mul2', 'Nhân số có hai chữ số với số có một chữ số', 'Two digits times one digit', 11, r => { const b = r(2, 6), a = r(11, Math.floor(99 / b)); return [`${a} × ${b} = ?`, a * b]; }],
      ['div2', 'Chia số có hai chữ số cho số có một chữ số', 'Two digits divided by one digit', 12, r => { const b = r(2, 6), a = r(11, Math.floor(99 / b)); return [`${a * b} : ${b} = ?`, a]; }],
      ['part', 'Tìm một phần mấy của một số', 'A part of a number', 9, r => { const a = r(2, 9), b = r(2, 9); return [L(`{1/${a}} của ${a * b} là ?`, `{1/${a}} of ${a * b} is ?`), b]; }],
      ['rem', 'Phép chia có dư', 'Division with a remainder', 11, r => { const b = r(3, 9), q = r(2, 9), d = r(1, b - 1); return [L(`${b * q + d} : ${b} = ${q}, dư ?`, `${b * q + d} : ${b} = ${q}, remainder ?`), d]; }],
      ['more', 'Gấp lên, giảm đi một số lần', 'Times more, times less', 9, r => { const a = r(3, 9), b = r(3, 9); return r(0, 1) ? [L(`Gấp ${a} lên ${b} lần được ?`, `${b} times as many as ${a} is ?`), a * b] : [L(`Giảm ${a * b} đi ${b} lần còn ?`, `${a * b} made ${b} times smaller is ?`), a]; }],
      ['expr', 'Tính giá trị biểu thức', 'Working out an expression', 12, r => { const a = r(3, 9), b = r(2, 9), c = r(5, 40); return r(0, 1) ? [`${c} + ${a} × ${b} = ?`, c + a * b] : [`${a} × (${b} + 2) = ?`, a * (b + 2)]; }],
      ['cmmm', 'Đổi xăng-ti-mét và mi-li-mét', 'Centimetres and millimetres', 6.5, r => { const a = r(2, 30); return r(0, 1) ? [`${a} cm = ? mm`, a * 10] : [`${a * 10} mm = ? cm`, a]; }],
    ],
    '3-2': [
      ['thou', 'Cộng, trừ số tròn nghìn', 'Adding and taking away thousands', 8, r => { const a = r(12, 90), b = r(2, a - 5); return r(0, 1) ? [`${f((a - b) * 1000)} + ${f(b * 1000)} = ?`, a * 1000] : [`${f(a * 1000)} - ${f(b * 1000)} = ?`, (a - b) * 1000]; }],
      ['add4', 'Cộng trong phạm vi 10 000', 'Adding within 10 000', 16, r => { const a = r(1100, 6400), b = r(120, 3400); return [`${f(a)} + ${f(b)} = ?`, a + b]; }],
      ['sub4', 'Trừ trong phạm vi 10 000', 'Subtracting within 10 000', 17, r => { const a = r(3500, 9900), b = r(120, 3300); return [`${f(a)} - ${f(b)} = ?`, a - b]; }],
      ['mul31', 'Nhân với số có một chữ số', 'Multiplying by one digit', 15, r => { const b = r(2, 5), a = r(105, 420); return [`${a} × ${b} = ?`, a * b]; }],
      ['div31', 'Chia cho số có một chữ số', 'Dividing by one digit', 16, r => { const b = r(2, 6), a = r(102, 230); return [`${a * b} : ${b} = ?`, a]; }],
      ['sqp', 'Chu vi hình vuông, hình chữ nhật', 'Perimeter of squares and rectangles', 12, r => { const a = r(6, 20), b = r(2, a - 1); return r(0, 1) ? [L(`Hình vuông cạnh ${a} cm có chu vi ? cm`, `A square with side ${a} cm has perimeter ? cm`), a * 4] : [L(`Hình chữ nhật dài ${a} cm, rộng ${b} cm có chu vi ? cm`, `A rectangle ${a} cm by ${b} cm has perimeter ? cm`), (a + b) * 2]; }],
      ['area', 'Diện tích hình vuông, hình chữ nhật', 'Area of squares and rectangles', 10, r => { const a = r(4, 9), b = r(3, 9); return a === b ? [L(`Hình vuông cạnh ${a} cm có diện tích ? cm²`, `A square with side ${a} cm has area ? cm²`), a * a] : [L(`Hình chữ nhật dài ${Math.max(a, b)} cm, rộng ${Math.min(a, b)} cm có diện tích ? cm²`, `A rectangle ${Math.max(a, b)} cm by ${Math.min(a, b)} cm has area ? cm²`), a * b]; }],
      ['cmp5', 'So sánh số có năm chữ số', 'Comparing five-digit numbers', 7, r => { const a = r(12000, 98000), b = r(0, 4) ? a + r(-900, 900) : a; return [`${f(a)} ? ${f(b)}`, { c: cmp(a, b) }]; }],
      ['round3', 'Làm tròn số', 'Rounding', 10, r => { const a = r(12, 98) * 100 + r(1, 99), k = r(0, 1) ? 100 : 1000; return [L(`Làm tròn ${f(a)} đến hàng ${k === 100 ? 'trăm' : 'nghìn'} được ?`, `${f(a)} rounded to the nearest ${k === 100 ? 'hundred' : 'thousand'} is ?`), Math.round(a / k) * k]; }],
    ],
    '4-1': [
      ['big', 'Cộng, trừ số lớn tròn nghìn', 'Adding and taking away large round numbers', 10, r => { const a = r(21, 90), b = r(3, 19); return r(0, 1) ? [`${f(a * 10000)} + ${f(b * 1000)} = ?`, a * 10000 + b * 1000] : [`${f(a * 10000)} - ${f(b * 10000)} = ?`, (a - b) * 10000]; }],
      ['kg', 'Đổi yến, tạ, tấn', 'Units of mass', 9, (r, one) => { const a = r(2, 9), b = r(1, 9); return one([L(`${a} tấn = ? kg`, `${a} t = ? kg`), a * 1000], [L(`${a} tạ = ? kg`, `${a} quintals = ? kg (1 quintal = 100 kg)`), a * 100], [L(`${a} tấn ${b} tạ = ? tạ`, `${a} t ${b} quintals = ? quintals (1 t = 10 quintals)`), a * 10 + b], [L(`${a} yến ${b} kg = ? kg`, `${a} × 10 kg + ${b} kg = ? kg`), a * 10 + b]); }],
      ['sec', 'Đổi phút, giây, thế kỉ', 'Minutes, seconds, centuries', 11, r => { const a = r(1, 5), b = r(1, 11) * 5; return r(0, 2) ? [L(`${a} phút ${b} giây = ? giây`, `${a} minutes ${b} seconds = ? seconds`), a * 60 + b] : [L(`${a} thế kỉ = ? năm`, `${a} centuries = ? years`), a * 100]; }],
      ['m2', 'Đổi đơn vị diện tích', 'Units of area', 9, (r, one) => { const a = r(2, 60); return one([`${a} m² = ? dm²`, a * 100], [`${a} dm² = ? cm²`, a * 100], [`${a * 100} dm² = ? m²`, a]); }],
      ['quick', 'Tính bằng cách thuận tiện', 'Adding the easy way', 12, r => { const a = r(1, 9) * 10 + r(1, 9), c = (r(1, 3) * 100) - a, b = r(12, 90); return c > 0 ? [`${a} + ${b} + ${c} = ?`, a + b + c] : [`${a} + ${b} + ${100 - a} = ?`, 100 + b]; }],
      ['sumdif', 'Tìm hai số biết tổng và hiệu', 'Two numbers from their sum and difference', 18, r => { const s = r(5, 40), d = r(1, 15); return r(0, 1) ? [L(`Tổng ${2 * s + d}, hiệu ${d}. Số lớn là ?`, `Sum ${2 * s + d}, difference ${d}. The larger number is ?`), s + d] : [L(`Tổng ${2 * s + d}, hiệu ${d}. Số bé là ?`, `Sum ${2 * s + d}, difference ${d}. The smaller number is ?`), s]; }],
      ['letter', 'Biểu thức chứa chữ', 'Expressions with a letter', 12, r => { const m = r(3, 9), a = r(3, 9), b = r(10, 60); return [L(`Với m = ${m} thì ${b} + ${a} × m = ?`, `If m = ${m}, then ${b} + ${a} × m = ?`), b + a * m]; }],
      ['val', 'Giá trị của chữ số', 'The value of a digit', 11, r => { const d = [r(1, 9)]; while (d.length < 6) { const x = r(1, 9); if (!d.includes(x)) d.push(x); } const i = r(0, 3); return [L(`Trong số ${f(+d.join(''))}, chữ số ${d[i]} có giá trị là ?`, `In ${f(+d.join(''))}, the digit ${d[i]} is worth ?`), d[i] * Math.pow(10, 5 - i)]; }],
      ['round5', 'Làm tròn đến hàng trăm nghìn', 'Rounding to the nearest hundred thousand', 12, r => { const a = r(12, 98) * 100000 + r(1, 99) * 1000; return [L(`Làm tròn ${f(a)} đến hàng trăm nghìn được ?`, `${f(a)} rounded to the nearest hundred thousand is ?`), Math.round(a / 100000) * 100000]; }],
      ['mul4', 'Nhân với số có một chữ số', 'Multiplying by one digit', 16, r => { const b = r(3, 8), a = r(120, 900); return [`${a} × ${b} = ?`, a * b]; }],
    ],
    '4-2': [
      ['ten', 'Nhân, chia với 10, 100, 1000', 'Multiplying and dividing by 10, 100, 1000', 8, (r, one) => { const a = r(12, 480), k = one(10, 100, 1000); return r(0, 1) ? [`${a} × ${f(k)} = ?`, a * k] : [`${f(a * k)} : ${f(k)} = ?`, a]; }],
      ['tt', 'Nhân, chia số tròn chục', 'Multiplying and dividing tens', 10, r => { const a = r(2, 9), b = r(2, 9); return r(0, 1) ? [`${a * 10} × ${b * 10} = ?`, a * b * 100] : [`${f(a * b * 100)} : ${b * 10} = ?`, a * 10]; }],
      ['mul22', 'Nhân với số có hai chữ số', 'Multiplying by two digits', 22, r => { const a = r(12, 45), b = r(11, 25); return [`${a} × ${b} = ?`, a * b]; }],
      ['div22', 'Chia cho số có hai chữ số', 'Dividing by two digits', 18, r => { const b = r(11, 25), a = r(3, 9); return [`${a * b} : ${b} = ?`, a]; }],
      ['easy', 'Nhân bằng cách thuận tiện', 'Multiplying the easy way', 12, (r, one) => { const [a, b] = one([25, 4], [5, 20], [50, 2], [4, 25]), c = r(3, 49); return [`${a} × ${c} × ${b} = ?`, a * b * c]; }],
      ['avg', 'Tìm số trung bình cộng', 'Finding the average', 16, r => { const m = r(12, 50), d = r(1, 9), e = r(1, 9); return [L(`Trung bình cộng của ${m - d}, ${m + d + e} và ${m - e} là ?`, `The average of ${m - d}, ${m + d + e} and ${m - e} is ?`), m]; }],
      ['fof', 'Tìm phân số của một số', 'A fraction of a number', 13, r => { const b = r(3, 9), a = r(2, b - 1), k = r(2, 9); return [L(`{${a}/${b}} của ${b * k} là ?`, `{${a}/${b}} of ${b * k} is ?`), a * k]; }],
      ['feq', 'Phân số bằng nhau', 'Equal fractions', 10, r => { const b = r(2, 9), a = r(1, b - 1), k = r(2, 6); return r(0, 1) ? [`{${a}/${b}} = {?/${b * k}}`, a * k] : [`{${a * k}/${b * k}} = {?/${b}}`, a]; }],
      ['fadd', 'Cộng, trừ phân số cùng mẫu số', 'Adding and subtracting fractions, same denominator', 8, r => { const b = r(5, 15), a = r(2, b - 2), c = r(1, a - 1 || 1); return r(0, 1) ? [`{${a}/${b}} + {${c}/${b}} = {?/${b}}`, a + c] : [`{${a}/${b}} - {${c}/${b}} = {?/${b}}`, a - c]; }],
      ['fadd2', 'Cộng phân số khác mẫu số', 'Adding fractions, different denominators', 14, r => { const b = r(2, 6), k = r(2, 4), a = r(1, b - 1), c = r(1, b * k - 1); return [`{${a}/${b}} + {${c}/${b * k}} = {?/${b * k}}`, a * k + c]; }],
    ],
    '5-1': [
      ['dadd', 'Cộng số thập phân', 'Adding decimals', 13, r => { const a = r(12, 380), b = r(12, 380); return [`${f(a / 10)} + ${f(b / 10)} = ?`, (a + b) / 10]; }],
      ['dsub', 'Trừ số thập phân', 'Subtracting decimals', 14, r => { const b = r(12, 280), a = b + r(11, 300); return [`${f(a / 10)} - ${f(b / 10)} = ?`, (a - b) / 10]; }],
      ['dten', 'Nhân nhẩm với 10, 100', 'Multiplying decimals by 10, 100', 9, (r, one) => { const a = r(105, 4990), k = one(10, 100); return [`${f(a / 100)} × ${k} = ?`, a * k / 100]; }],
      ['ddiv', 'Chia nhẩm cho 10, 100', 'Dividing by 10, 100', 10, (r, one) => { const a = r(21, 980), k = one(10, 100); return [`${a} : ${k} = ?`, a / k]; }],
      ['dmul', 'Nhân số thập phân với số tự nhiên', 'A decimal times a whole number', 14, r => { const a = r(11, 95), b = r(2, 9); return [`${f(a / 10)} × ${b} = ?`, a * b / 10]; }],
      ['dint', 'Chia số thập phân cho số tự nhiên', 'A decimal divided by a whole number', 14, r => { const b = r(2, 8), a = r(11, 60); return [`${f(a * b / 10)} : ${b} = ?`, a / 10]; }],
      ['f10', 'Viết phân số thành số thập phân', 'Fractions as decimals', 8, (r, one) => { const k = one(10, 100), a = r(3, 98); return [`{${a}/${k}} = ?`, a / k]; }],
      ['len', 'Viết số đo dưới dạng số thập phân', 'Measures as decimals', 11, (r, one) => { const a = r(11, 98); return one([`${f(a / 10)} m = ? cm`, a * 10], [`${a * 10} cm = ? m`, a / 10], [`${f(a / 10)} kg = ? g`, a * 100], [`${f(a * 100)} m = ? km`, a / 10]); }],
      ['tri', 'Diện tích hình tam giác', 'Area of a triangle', 13, r => { const a = r(2, 12) * 2, h = r(3, 12); return [L(`Hình tam giác đáy ${a} cm, chiều cao ${h} cm có diện tích ? cm²`, `A triangle with base ${a} cm and height ${h} cm has area ? cm²`), a * h / 2]; }],
      ['circ', 'Chu vi hình tròn', 'Circumference of a circle', 14, (r, one) => { const d = one(1, 2, 3, 5, 10, 20, 100); return [L(`Hình tròn đường kính ${d} cm có chu vi ? cm (3,14)`, `A circle with diameter ${d} cm has circumference ? cm (3,14)`), U.round(3.14 * d, 2)]; }],
    ],
    '5-2': [
      ['pof', 'Tìm phần trăm của một số', 'A percentage of a number', 14, (r, one) => { const p = one(10, 20, 25, 50, 75), n = r(2, 40) * 20; return [L(`${p}% của ${n} là ?`, `${p}% of ${n} is ?`), p * n / 100]; }],
      ['ratio', 'Tỉ số phần trăm', 'Ratios as percentages', 13, (r, one) => { const b = one(4, 5, 10, 20, 25, 50), a = r(1, b - 1); return [`{${a}/${b}} = ?%`, a * 100 / b]; }],
      ['cube', 'Thể tích hình lập phương', 'Volume of a cube', 13, r => { const a = r(2, 6); return [L(`Hình lập phương cạnh ${a} cm có thể tích ? cm³`, `A cube with edge ${a} cm has volume ? cm³`), a * a * a]; }],
      ['box', 'Thể tích hình hộp chữ nhật', 'Volume of a box', 15, r => { const a = r(5, 12), b = r(2, 5), c = r(2, 5); return [L(`Hình hộp chữ nhật dài ${a} cm, rộng ${b} cm, cao ${c} cm có thể tích ? cm³`, `A box ${a} cm by ${b} cm by ${c} cm has volume ? cm³`), a * b * c]; }],
      ['vol', 'Đổi đơn vị thể tích', 'Units of volume', 9, (r, one) => { const a = r(2, 48); return one([`${a} m³ = ? dm³`, a * 1000], [`${a} dm³ = ? cm³`, a * 1000], [`${f(a * 1000)} dm³ = ? m³`, a]); }],
      ['time', 'Đổi số đo thời gian', 'Units of time', 11, (r, one) => { const a = r(1, 5), b = r(1, 11) * 5; return one([L(`${a} giờ ${b} phút = ? phút`, `${a} hours ${b} minutes = ? minutes`), a * 60 + b], [L(`${f(a + 0.5)} giờ = ? phút`, `${f(a + 0.5)} hours = ? minutes`), a * 60 + 30], [L(`${a} ngày = ? giờ`, `${a} days = ? hours`), a * 24]); }],
      ['speed', 'Tính vận tốc', 'Finding speed', 12, r => { const v = r(3, 16) * 5, t = r(2, 5); return [L(`Đi ${v * t} km trong ${t} giờ. Vận tốc là ? km/giờ`, `${v * t} km in ${t} hours. The speed is ? km/h`), v]; }],
      ['dist', 'Tính quãng đường', 'Finding distance', 12, r => { const v = r(4, 12) * 5, t = r(2, 5); return [L(`Đi ${t} giờ với vận tốc ${v} km/giờ được ? km`, `${t} hours at ${v} km/h is ? km`), v * t]; }],
      ['face', 'Diện tích toàn phần hình lập phương', 'Surface area of a cube', 14, r => { const a = r(2, 10); return [L(`Hình lập phương cạnh ${a} cm có diện tích toàn phần ? cm²`, `A cube with edge ${a} cm has surface area ? cm²`), a * a * 6]; }],
    ],
  };

  /** Ten questions for grade g, term s: different kinds first, mostly of this term, the quick ones at the start. */
  function makeRound(g, s, seed) {
    const rng = U.makeRng(seed), r = (a, b) => U.rand(rng, a, b), one = (...a) => a[r(0, a.length - 1)];
    const own = U.shuffle(rng, BANK[g + '-' + s]).slice(0, s === 2 ? 8 : N), old = s === 2 ? U.shuffle(rng, BANK[g + '-1']) : [];
    const kinds = own.concat(old).slice(0, N); let i = 0; while (kinds.length < N) kinds.push(own[i++]);
    const seen = {}, out = kinds.map(k => {
      let q, n = 0; do { q = k[4](r, one); } while (seen[q[0]] && n++ < 40); seen[q[0]] = 1;
      return { id: k[0], name: [k[1], k[2]], t: k[3], q: q[0], a: q[1] };
    });
    return out.sort((x, y) => x.t - y.t);
  }

  /* ---- the pace ---- */
  const fresh = () => ({ f: 0, sk: {}, play: 0, win: 0, gap: 0.12, hist: [] });
  const predict = (p, q) => { const k = p.sk[q.id], w = k ? k[1] / (k[1] + 3) : 0; return q.t * (w ? w * k[0] + (1 - w) * p.f : p.f); };
  /** ISA's seconds for each question: together exactly `gap` less than the child's usual time, each a little uneven. */
  function isaPlan(p, qs, rng) {
    const usual = qs.map(q => predict(p, q)), sum = usual.reduce((a, b) => a + b, 0), raw = usual.map(t => t * (0.85 + 0.3 * rng())), k = sum * (1 - p.gap) / raw.reduce((a, b) => a + b, 0);
    return { usual, sum, isa: raw.map(t => t * k), total: sum * (1 - p.gap) };
  }
  /** Learns from a finished round: ts = the child's seconds for each question. → the ratio of this round, long stops left out. */
  function learn(p, qs, ts) {
    const first = !p.f, rs = ts.map((t, i) => t / qs[i].t), mid = rs.slice().sort((a, b) => a - b)[N >> 1];
    // one question left standing (a drink of water, a question to Mum) must not make the pace slow
    const safe = rs.map((x, i) => clamp(x, 0.08, 2.5 * (first ? mid : Math.max(mid, predict(p, qs[i]) / qs[i].t))));
    const all = safe.reduce((s, x, i) => s + x * qs[i].t, 0) / qs.reduce((s, q) => s + q.t, 0), step = (was, now) => Math.min(was * 1.08, was + (now - was) * 0.2);
    p.f = first ? all : step(p.f, all);
    qs.forEach((q, i) => { const k = p.sk[q.id]; p.sk[q.id] = k ? [U.round(step(k[0], safe[i]), 4), Math.min(20, k[1] + 1)] : [U.round(first ? safe[i] : Math.min(safe[i], p.f * 1.6), 4), 1]; });
    p.f = U.round(p.f, 4); return all;
  }
  /** After a round: who won, the pace for the next one, and whether ISA had to be fitted to the child again (`eased`). */
  const FAR = 1.2, LOW = 3;
  function settle(p, k, qs, ts, plan) {
    const all = learn(p, qs, ts); if (!plan) return { won: false, eased: false };
    const mine = ts.reduce((a, b) => a + b, 0), won = mine < plan.total, base = qs.reduce((t, q) => t + q.t, 0);
    p.play++; if (won) p.win++; p.gap = won ? 0.15 : 0.1; p.hist = p.hist.concat([[U.round(mine / N, 2), won ? 1 : 0]]).slice(-20);
    // the races lost in a row: [the child's ratio, how many times ISA's time]
    p.low = won ? [] : (p.low || []).concat([[U.round(all, 4), U.round(all * base / plan.total, 3)]]).slice(-LOW);
    const avg = i => p.low.reduce((t, x) => t + x[i], 0) / p.low.length;
    if (p.low.length < LOW || avg(1) < FAR) return { won, eased: false };
    const kinds = BANK[k].map(x => ({ id: x[0], t: x[3] })), now = kinds.reduce((t, q) => t + predict(p, q), 0) / kinds.reduce((t, q) => t + q.t, 0), up = Math.max(1, avg(0) / now);
    p.f = U.round(p.f * up, 4); for (const id in p.sk) p.sk[id][0] = U.round(p.sk[id][0] * up, 4); p.low = [];
    return { won, eased: up > 1.01 };
  }

  /* ---- looks ---- */
  let styled = false;
  function css() {
    if (styled) return; styled = true;
    const s = document.createElement('style'); s.textContent = `
.du-pill { background: linear-gradient(180deg, #4DA3FF, #2B7FE0) !important; box-shadow: 0 4px 0 #1D5FAE, 0 6px 14px rgba(0, 0, 0, .15) !important; animation: none !important; }
.du-lobby { max-width: 1000px; margin: 0 auto; display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 18px; align-items: start; }
.du-host { text-align: center; color: #fff; } .du-host .du-isa { width: 250px; margin: 18px auto 0; }
.du-say { background: #fff; color: var(--ink); border-radius: 20px; padding: 12px 16px; font-size: 18px; font-weight: 800; line-height: 1.4; box-shadow: var(--shadow); }
.du-box { padding: 20px 22px; display: flex; flex-direction: column; gap: 16px; }
.du-box h3 { margin: 0 0 8px; font-size: 17px; font-weight: 800; color: var(--ink-2); }
.du-chips { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; } .du-chips.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.du-chip { min-height: 50px; border-radius: 16px; background: #fff; box-shadow: inset 0 0 0 2px var(--line); font-size: 18px; font-weight: 800; color: var(--ink); padding: 0 4px; }
.du-chip.on { background: #E3F0FF; box-shadow: inset 0 0 0 3px #2B7FE0; color: #1D5FAE; }
.du-pace { background: #F1F8FF; border-radius: 18px; padding: 14px 16px; font-size: 17px; font-weight: 700; line-height: 1.45; color: var(--ink); } .du-pace b { font-size: 22px; font-weight: 900; }
.du-hist { display: flex; align-items: flex-end; gap: 6px; height: 74px; margin-top: 10px; } .du-hist div { flex: 1; max-width: 46px; text-align: center; font-size: 13px; font-weight: 800; color: var(--ink-2); line-height: 1.2; } .du-hist i { display: block; border-radius: 6px 6px 3px 3px; background: #A9C9EC; margin-top: 2px; } .du-hist .w i { background: #F7A93B; }
.du-start { align-self: stretch; }
.du-race { flex: 1; min-height: 0; overflow-y: auto; width: 100%; max-width: 1120px; margin: 0 auto; padding: 4px 24px calc(18px + var(--safe-b)); display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr) minmax(280px, 360px); grid-template-areas: 'track pad' 'board pad'; grid-template-rows: auto minmax(0, 1fr); align-content: start; }
.du-track { grid-area: track; padding: 12px 16px; } .du-lane { position: relative; height: 62px; margin: 0 26px; } .du-lane.me { margin-bottom: 4px; } .du-lane.isa { margin-top: 4px; }
.du-run { position: absolute; bottom: 0; left: 0; width: 56px; margin-left: -28px; height: 62px; transition: left .5s cubic-bezier(.3, 1.3, .5, 1); display: grid; place-items: end center; }
.du-run .me-face { width: 50px; height: 50px; border-radius: 50%; background: radial-gradient(circle at 35% 28%, #FFB061, #F47A2A); color: #fff; display: grid; place-items: center; font-size: 19px; font-weight: 900; box-shadow: inset 0 0 0 3px #fff, 0 3px 8px rgba(0, 0, 0, .2); overflow: hidden; }
.du-run .isa-face { width: 53px; } .du-run.hop > * { animation: duHop .45s ease; } @keyframes duHop { 40% { transform: translateY(-9px) rotate(-5deg); } }
.du-lane .du-tag { position: absolute; right: -22px; top: 0; font-size: 14px; font-weight: 800; color: var(--ink-2); }
.du-ruler { position: relative; height: 40px; border-radius: 8px; background: linear-gradient(180deg, #FFE9A8, #FFD66B); box-shadow: inset 0 0 0 2px #E0AE3A; padding: 0 26px; }
.du-ruler div { position: relative; height: 100%; } .du-ruler span { position: absolute; top: 0; bottom: 0; width: 28px; margin-left: -14px; display: grid; place-items: center; font-size: 15px; font-weight: 900; color: #7A5600; }
.du-ruler span::before, .du-ruler span::after { content: ''; position: absolute; left: 13px; width: 2px; height: 7px; background: #B98A1E; } .du-ruler span::before { top: 2px; } .du-ruler span::after { bottom: 2px; } .du-ruler span.end { color: #C6303A; }
.du-board { grid-area: board; min-height: 190px; align-items: center; justify-content: center; text-align: center; border-width: 10px; padding: 14px 18px; }
.du-kind { font-size: 19px; color: var(--chalk-y); line-height: 1.25; } .du-q { font-size: 50px; line-height: 1.4; margin-top: 8px; } .du-q.long { font-size: 32px; } .du-note { min-height: 28px; font-size: 21px; color: var(--chalk-p); margin-top: 6px; line-height: 1.25; }
.du-in { display: inline-block; min-width: 1.7em; padding: 0 .25em; border: 3px dashed var(--chalk-y); border-radius: 12px; line-height: 1.2; color: var(--chalk-y); white-space: nowrap; } .du-in.ok { border: 3px solid var(--chalk-g); color: var(--chalk-g); } .du-in.no { border-color: var(--chalk-p); color: var(--chalk-p); animation: duShake .4s; } @keyframes duShake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
.du-f { display: inline-block; vertical-align: middle; text-align: center; line-height: 1.12; font-size: .78em; margin: 0 .1em; } .du-f > span { display: block; padding: 0 .2em 2px; } .du-f > span + span { border-top: 3px solid currentColor; padding-top: 2px; }
.du-pad { grid-area: pad; padding: 14px; align-self: start; display: flex; flex-direction: column; gap: 12px; } .du-pad .keypad.signs { grid-template-columns: 1fr; } .du-pad .signs .key { height: 84px; font-size: 40px; } .du-pad.wait { opacity: .5; pointer-events: none; } .du-pad .btn { width: 100%; }
.du-count { position: absolute; inset: 0; display: grid; place-items: center; font: 900 120px var(--font); color: var(--chalk-y); } .du-count span { animation: duPop .8s ease both; } .du-count span.w { font-size: 60px; } @keyframes duPop { 0% { transform: scale(.4); opacity: 0; } 35% { transform: scale(1); opacity: 1; } }
.du-end { max-width: 1000px; margin: 0 auto; display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 18px; align-items: start; } .du-end .card { padding: 18px 20px; }
.du-sum { text-align: center; } .du-sum h2 { margin: 4px 0; font-size: 28px; font-weight: 900; line-height: 1.2; } .du-sum p { margin: 6px 0; font-size: 17px; font-weight: 700; line-height: 1.4; color: var(--ink-2); } .du-sum .du-isa { width: 130px; margin: 0 auto; } .du-sum .btn { width: 100%; margin-top: 10px; }
.du-prize { display: inline-block; margin: 4px 0 2px; padding: 6px 18px; border-radius: 18px; background: #FFF1D6; font-size: 22px; font-weight: 900; color: #7A5600; white-space: pre; }
.du-vs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 12px 0; } .du-vs div { border-radius: 16px; padding: 10px 6px; background: #F1F8FF; font-size: 15px; font-weight: 800; color: var(--ink-2); } .du-vs b { display: block; font-size: 25px; font-weight: 900; color: var(--ink); } .du-vs .first { background: #FFF1D6; box-shadow: inset 0 0 0 3px #F7A93B; }
.du-rows { display: grid; gap: 6px; } .du-row { display: grid; grid-template-columns: minmax(0, 1fr) 42%; gap: 12px; align-items: center; padding: 6px 0; border-top: 2px solid var(--line); font-size: 17px; font-weight: 800; line-height: 1.3; } .du-row:first-child { border-top: 0; } .du-row .du-f { font-size: .8em; } .du-row .du-f > span + span { border-top-width: 2px; } .du-row u { text-decoration: none; color: #1D7F49; } .du-row small { display: block; font-size: 13px; font-weight: 700; color: #B0423F; }
.du-bars { display: grid; gap: 3px; font-size: 13px; font-weight: 800; color: var(--ink-2); } .du-bars span { display: flex; align-items: center; gap: 6px; white-space: nowrap; } .du-bars i { display: block; height: 10px; min-width: 3px; border-radius: 5px; background: #F47A2A; } .du-bars .r i { background: #5AA9E6; }
.du-key { display: flex; gap: 16px; font-size: 14px; font-weight: 800; color: var(--ink-2); margin-bottom: 6px; } .du-key i { display: inline-block; width: 12px; height: 12px; border-radius: 4px; margin-right: 5px; background: #F47A2A; } .du-key .r { background: #5AA9E6; }
@media (min-width: 900px) and (min-height: 600px) { .du-q { font-size: 74px; } .du-q.long { font-size: 42px; } .du-kind { font-size: 26px; } .du-note { font-size: 26px; min-height: 34px; } .du-pad .key { height: 76px; font-size: 32px; } }
@media (min-width: 700px) and (orientation: portrait) { .du-board { min-height: 270px; } .du-q { font-size: 66px; } .du-q.long { font-size: 40px; } .du-kind { font-size: 25px; } .du-note { font-size: 25px; } .du-pad { max-width: none; } .du-pad .key { height: 76px; font-size: 32px; } }
@media (max-width: 760px) and (orientation: portrait) { .du-lobby, .du-end { grid-template-columns: minmax(0, 1fr); } .du-host { display: flex; align-items: center; gap: 12px; } .du-host .du-isa { order: -1; width: 96px; flex: none; margin: 0; } .du-say { font-size: 16px; text-align: left; } }
@media (orientation: portrait) { .du-race { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'track' 'board' 'pad'; grid-template-rows: none; } .du-pad { width: 100%; max-width: 560px; justify-self: center; } .du-pad .signs, .du-pad .keypad.signs { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 640px) { .du-race { padding: 2px 12px calc(12px + var(--safe-b)); gap: 10px; } .du-track { padding: 8px 8px; } .du-lane { height: 48px; margin: 0 22px; } .du-run { height: 48px; } .du-run .me-face { width: 42px; height: 42px; font-size: 16px; } .du-run .isa-face { width: 42px; } .du-ruler { height: 32px; padding: 0 22px; } .du-board { min-height: 150px; padding: 8px 10px; } .du-q { font-size: 40px; } .du-q.long { font-size: 25px; } .du-kind { font-size: 17px; } .du-pad { padding: 10px; gap: 10px; } .du-pad .key { height: 50px; } .du-chip { font-size: 16px; } }
@media (orientation: landscape) and (max-height: 560px) { .du-race { gap: 8px; padding: 0 14px 8px; grid-template-columns: minmax(0, 1fr) 270px; } .du-track { padding: 6px 10px; } .du-lane { height: 40px; } .du-run { height: 40px; } .du-run .me-face { width: 36px; height: 36px; font-size: 14px; } .du-run .isa-face { width: 35px; } .du-ruler { height: 26px; } .du-ruler span::before, .du-ruler span::after { height: 4px; } .du-board { min-height: 130px; border-width: 7px; padding: 4px 12px; } .du-q { font-size: 38px; margin-top: 2px; } .du-q.long { font-size: 25px; } .du-kind { font-size: 16px; } .du-note { min-height: 22px; font-size: 17px; margin-top: 2px; } .du-pad { padding: 8px; gap: 8px; } .du-pad .keypad { gap: 6px; } .du-pad .key { height: 44px; border-radius: 13px; font-size: 24px; } .du-pad .signs .key { height: 64px; } .du-pad .btn { min-height: 46px; } .du-lobby { grid-template-columns: 220px minmax(0, 1fr); } .du-host .du-isa { width: 130px; } .du-say { font-size: 15px; padding: 8px 12px; } .du-count { font-size: 80px; } .du-end { grid-template-columns: 270px minmax(0, 1fr); } }
@media (prefers-reduced-motion: reduce) { .du-run { transition: none; } .du-run.hop > *, .du-in.no, .du-count span { animation: none; } }`;
    document.head.append(s);
  }
  const secs = x => f(x, 1), pct = x => Math.max(1, Math.round(Math.abs(x) * 100));
  const show = (q, box) => q.replace(/\{([^/}]+)\/([^}]+)\}/g, '<span class="du-f"><span>$1</span><span>$2</span></span>').replace(' - ', ' − ').replace('? ', '?\u00a0').replace('?', box);
  const ansText = a => (typeof a === 'object' ? SIGNS[a.c].replace('<', '&lt;') : f(a));
  const esc = q => q.replace(/</g, '&lt;');
  function isa(mood, act) {
    const w = api.h('div', { class: 'du-isa mini-mascot' }); let e = null;
    try { if (window.Isa3D) e = Isa3D.make({ mood, S: api.state(), act: true }); } catch (x) { e = null; }
    w.append(e || api.mascot(mood)); if (e && e.isa && act) setTimeout(() => e.isa.play(act), 350); return w;
  }
  const store = () => { const S = api.state(); if (!S.duel) S.duel = { v: 1, g: {}, cup: 0 }; return S.duel; };
  const paceOf = k => { const d = store(); return d.g[k] || (d.g[k] = fresh()); };

  /* ---- choosing ---- */
  function open(a, g, s) {
    api = a; css(); api.stopSpeech(); const S = api.state(), h = api.h, d = store();
    g = g || d.last && d.last[0] || clamp(S.grade || 1, 1, 5); s = s || d.last && d.last[1] || (S.sem === 2 ? 2 : 1);
    const p = d.g[g + '-' + s] || fresh(), ready = p.f > 0, chip = (on, t, go) => h('button', { class: 'du-chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: () => { api.sfx.tap(); go(); } }, t);
    const word = ready ? L('Mình cùng giải 10 câu nhé. ISA sẽ nhanh hơn bé ngày thường một chút, bé vượt lên là thắng!', 'Let\'s solve 10 questions together. ISA goes a little faster than your usual pace: speed up and you win!')
      : L('Trước khi đấu, bé làm 10 câu khởi động để ISA biết tốc độ của bé nhé!', 'Before we race, do 10 warm-up questions so ISA learns your pace!');
    const last = p.hist.slice(-8), top = Math.max(1, ...last.map(x => x[0]));
    const pace = h('div', { class: 'du-pace' });
    if (ready) {
      const mean = BANK[g + '-' + s].reduce((t, k) => t + predict(p, { id: k[0], t: k[3] }), 0) / BANK[g + '-' + s].length;
      pace.innerHTML = `${L('Tốc độ của bé: khoảng', 'Your pace: about')} <b>${secs(mean)}</b> ${L('giây mỗi câu', 'seconds a question')}<br>${L(`Đã đấu ${p.play} trận, thắng ${p.win} trận. Mỗi trận thắng được ${WIN_STARS} ⭐`, `${p.play} races, ${p.win} won. Each win gives ${WIN_STARS} ⭐`)}`;
      if (last.length) { pace.append(h('div', { class: 'du-hist', role: 'img', 'aria-label': L('Số giây mỗi câu ở các trận gần đây', 'Seconds a question in the latest races') }, ...last.map(x => h('div', { class: x[1] ? 'w' : '' }, f(x[0], 1), h('i', { style: { height: Math.max(6, 46 * x[0] / top) + 'px' } }))))); pace.append(h('small', null, L('Giây mỗi câu ở các trận gần đây, cột cam là trận bé thắng', 'Seconds a question in the latest races; orange means you won'))); }
    } else pace.textContent = L('ISA chưa biết tốc độ của bé ở phần này. Lượt khởi động không tính thắng thua, bé cứ làm thoải mái nhé.', 'ISA does not know your pace here yet. The warm-up is not a race, so take it easy.');
    api.screen(api.topbar(L('Đấu toán', 'Maths race'), L('Bé và ISA cùng giải 10 câu', 'You and ISA solve 10 questions'), api.backBtn(api.home), [h('div', { class: 'pill', 'aria-label': L('Số cúp', 'Cups') }, h('span', { class: 'e' }, '🏆'), d.cup || 0)]),
      h('div', { class: 'scroll' }, h('div', { class: 'du-lobby' },
        h('div', { class: 'du-host' }, h('div', { class: 'du-say' }, word), isa('happy', 'wave')),
        h('div', { class: 'card du-box' },
          h('div', null, h('h3', null, L('Bé chọn lớp', 'Choose a grade')), h('div', { class: 'du-chips' }, ...[1, 2, 3, 4, 5].map(n => chip(n === g, api.G(n), () => open(api, n, s))))),
          h('div', null, h('h3', null, L('Bé đang học', 'You are in')), h('div', { class: 'du-chips two' }, ...[1, 2].map(n => chip(n === s, L(`Học kì ${n}`, `Term ${n}`), () => open(api, g, n))))),
          pace,
          h('button', { class: 'btn du-start', onclick: () => { api.sfx.tap(); d.last = [g, s]; api.save(); race(g, s); } }, ready ? L('Vào đấu', 'Race!') : L('Khởi động', 'Warm up'))))));
    api.speak(word);
  }

  /* ---- the race ---- */
  function race(g, s) {
    const h = api.h, S = api.state(), key = g + '-' + s, p = paceOf(key), warm = !p.f, seed = (Math.random() * 4e9) >>> 0;
    const qs = makeRound(g, s, seed), plan = warm ? null : isaPlan(p, qs, U.makeRng(seed + 1));
    api.stopSpeech();
    const ts = [], wrongs = []; let i = -1, typed = '', miss = 0, busy = true, clock = 0, qAt = 0, tPrev = 0, isaN = 0, over = false;
    const isaAt = []; if (plan) plan.isa.reduce((t, x, k) => (isaAt[k] = t + x), 0);
    const spot = n => n * 10 + '%', time = h('div', { class: 'pill' }, '0,0');
    const name = (S.name || '').trim(), me = h('div', { class: 'du-run' }, h('div', { class: 'me-face' }, name && name.length < 4 ? name : L('Bé', 'You'))), bot = h('div', { class: 'du-run' }, h('div', { class: 'isa-face mini-mascot' }, api.mascot('happy')));
    const botTag = h('div', { class: 'du-tag' }), meTag = h('div', { class: 'du-tag' });
    const track = h('div', { class: 'card du-track' }, h('div', { class: 'du-lane me' }, meTag, me), h('div', { class: 'du-ruler', 'aria-hidden': 'true' }, h('div', null, ...Array.from({ length: N + 1 }, (_, n) => h('span', { class: n === N ? 'end' : '', style: { left: spot(n) } }, n)))), warm ? null : h('div', { class: 'du-lane isa' }, botTag, bot));
    const board = h('div', { class: 'board du-board' }), pad = h('div', { class: 'card du-pad wait' }), root = h('div', { class: 'du-race' }, track, board, pad);
    api.screen(api.topbar(warm ? L('Khởi động', 'Warm-up') : L('Đấu toán', 'Maths race'), `${api.G(g)} · ${L('Học kì', 'Term')} ${s}`, api.backBtn(() => { over = true; open(api, g, s); }), [time]), root);
    const hop = e => { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); };
    const go = (e, n) => { e.style.left = spot(n); hop(e); };

    let note = null, box = null;
    function ask() {
      i++; typed = ''; miss = 0; busy = false; qAt = clock; const q = qs[i];
      board.innerHTML = `<div class="du-kind">${L('Câu', 'Question')} ${i + 1} · ${api.tx(...q.name)}</div><div class="du-q${q.q.length > 24 ? ' long' : ''}">${show(q.q, '<span class="du-in">?</span>')}</div><div class="du-note" aria-live="polite"></div>`;
      note = board.querySelector('.du-note'); box = board.querySelector('.du-in'); pad.classList.remove('wait'); pad.innerHTML = '';
      const k = (t, fn, c, label) => h('button', { class: 'key' + (c || ''), 'aria-label': label || t, onclick: () => fn() }, t);
      if (typeof q.a === 'object') pad.append(h('div', { class: 'keypad signs' }, ...SIGNS.map((c, n) => k(c, () => answer(n), '', [L('bé hơn', 'less than'), L('lớn hơn', 'greater than'), L('bằng', 'equal to')][n]))));
      else pad.append(h('div', { class: 'keypad' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => k(String(n), () => type(String(n)))), g === 5 ? k(',', () => type(','), ' fn', L('dấu phẩy', 'comma')) : h('span'), k('0', () => type('0')), k('⌫', () => type(null), ' fn', L('xóa', 'delete'))), h('button', { class: 'btn', onclick: () => answer() }, L('Trả lời', 'Answer')));
    }
    function type(c) {
      if (busy || over) return; if (c === null) typed = typed.slice(0, -1); else if (c === ',' ? !typed || typed.includes(',') : typed.length > 8) return; else typed = typed === '0' && c !== ',' ? c : typed + c;
      api.sfx.tap(); box.className = 'du-in'; const [a, b] = typed.split(','); box.textContent = typed ? f(+a) + (b == null ? '' : ',' + b) : '?';
    }
    function answer(n) {
      if (busy || over) return; const q = qs[i], sign = typeof q.a === 'object'; if (!sign && !typed) return;
      const ok = sign ? n === q.a.c : Math.abs(U.parseNum(typed) - q.a) < 1e-9; if (sign) box.textContent = SIGNS[n];
      if (ok) {
        busy = true; ts[i] = clock - qAt; wrongs[i] = miss; box.className = 'du-in ok'; note.textContent = ''; api.sfx.combo(i); pad.classList.add('wait'); go(me, i + 1); api.answered(!miss);
        if (i + 1 === N) { over = true; time.textContent = secs(clock); setTimeout(() => { if (root.isConnected) finish(); }, 900); } else setTimeout(() => { if (root.isConnected) ask(); }, 420);
        return;
      }
      miss++; busy = true; typed = ''; box.className = 'du-in no'; api.sfx.bad(); pad.classList.add('wait');
      note.innerHTML = miss > 1 ? L(`Đáp án là ${ansText(q.a)}, bé nhập lại nhé`, `The answer is ${ansText(q.a)}, now enter it`) : L('Chưa đúng, bé tính lại nhé', 'Not yet, try again');
      setTimeout(() => { if (!root.isConnected) return; busy = false; box.className = 'du-in'; box.textContent = '?'; pad.classList.remove('wait'); }, 2000);
    }
    const onKey = e => { if (!root.isConnected) { document.removeEventListener('keydown', onKey); return; } if (i < 0 || e.ctrlKey || e.metaKey) return; const sign = typeof qs[i].a === 'object'; if (sign) { const n = SIGNS.indexOf(e.key); if (n >= 0) answer(n); return; } if (/^\d$/.test(e.key)) type(e.key); else if ((e.key === ',' || e.key === '.') && g === 5) type(','); else if (e.key === 'Backspace') { e.preventDefault(); type(null); } else if (e.key === 'Enter') { e.preventDefault(); answer(); } };
    document.addEventListener('keydown', onKey);

    // the race clock: stands still between two questions, and while the app is hidden (a long step is a sleep, not time)
    function beat(now) {
      if (!root.isConnected || over) return; const step = now - tPrev; tPrev = now;
      if (!document.hidden && step < 1500 && !(busy && ts.length > i)) clock += step / 1000;
      time.textContent = secs(clock);
      if (plan) while (isaN < N && clock >= isaAt[isaN]) { isaN++; go(bot, isaN); if (isaN === N) { botTag.textContent = L('ISA xong rồi, bé làm nốt nhé!', 'ISA is done, keep going!'); botTag.style.right = '34px'; } }
      setTimeout(() => beat(performance.now()), 100);
    }
    let n = 3; const count = h('div', { class: 'du-count' }); board.append(count);
    (function tick() { if (!root.isConnected) return; if (n) { count.innerHTML = `<span>${n--}</span>`; api.sfx.tap(); setTimeout(tick, 750); } else { count.innerHTML = `<span class="w">${L('Bắt đầu!', 'Go!')}</span>`; api.sfx.good(); setTimeout(() => { if (!root.isConnected) return; tPrev = performance.now(); ask(); beat(tPrev); }, 600); } })();

    function finish() {
      const mine = ts.reduce((a, b) => a + b, 0), d = store(), { won, eased } = settle(p, key, qs, ts, plan), better = warm ? 0 : 1 - mine / plan.sum;
      if (won) { d.cup = (d.cup || 0) + 1; S.coins = U.round((S.coins || 0) + WIN_STARS, 2); }
      d.last = [g, s]; api.save(); result({ g, s, qs, ts, wrongs, plan, mine, warm, won, eased, better, p });
    }
  }

  /* ---- after the race ---- */
  function result(o) {
    const h = api.h, { qs, ts, wrongs, plan, mine, warm, won, eased, better } = o, top = Math.max(...ts, ...(plan ? plan.isa : [0])), again = () => { api.sfx.tap(); race(o.g, o.s); };
    const title = warm ? L('ISA đo xong rồi!', 'All measured!') : won ? L('Bé thắng rồi!', 'You win!') : L('ISA về trước!', 'ISA got there first!');
    const msg = warm ? L(`Trung bình bé làm mỗi câu hết ${secs(mine / N)} giây. Giờ mình đấu thật nhé!`, `You take about ${secs(mine / N)} seconds a question. Now let's race!`)
      : won ? L(`Bé nhanh hơn ngày thường ${pct(better)}%. Giỏi quá, bé được thêm 1 cúp và ${WIN_STARS} sao!`, `You were ${pct(better)}% faster than usual. Great, one more cup and ${WIN_STARS} stars!`)
        : eased ? L('ISA chạy nhanh quá rồi! ISA đã chỉnh lại cho vừa với tốc độ của bé, mình đấu lại nhé!', 'ISA went too fast! ISA has matched your pace again, let\'s have another race!')
        : better >= 0.005 ? L(`Bé đã nhanh hơn ngày thường ${pct(better)}%, chỉ thiếu ${secs(Math.max(0.1, mine - plan.total))} giây nữa là thắng. Đấu lại nhé!`, `You were ${pct(better)}% faster than usual, just ${secs(Math.max(0.1, mine - plan.total))} seconds short of winning. Try again!`)
          : L('Lần này bé chậm hơn ngày thường một chút. Không sao, mình đấu lại nhé!', 'A little slower than usual this time. Never mind, let\'s race again!');
    // what to practise: the kind furthest behind the child's own pace, or missed
    const base = warm ? o.p.f : 0, lag = qs.map((q, i) => ts[i] / (warm ? q.t * base : plan.usual[i]) + wrongs[i]), w = lag.indexOf(Math.max(...lag));
    const bar = (t, c) => h('span', { class: c }, h('i', { style: { width: 70 * t / top + '%' } }), secs(t));
    const rows = qs.map((q, i) => h('div', { class: 'du-row' }, h('div', { html: show(esc(q.q), `<u>${ansText(q.a)}</u>`) + (wrongs[i] ? `<small>${L(`Sai ${wrongs[i]} lần`, `${wrongs[i]} wrong`)}</small>` : '') }), h('div', { class: 'du-bars' }, bar(ts[i], ''), plan ? bar(plan.isa[i], 'r') : null)));
    api.screen(api.topbar(L('Kết quả', 'Result'), `${api.G(o.g)} · ${L('Học kì', 'Term')} ${o.s}`, api.backBtn(() => open(api, o.g, o.s)), [h('div', { class: 'pill' }, h('span', { class: 'e' }, '🏆'), store().cup || 0), api.coinPill()]),
      h('div', { class: 'scroll' }, h('div', { class: 'du-end' },
        h('div', { class: 'card du-sum' }, isa(won || warm ? 'cheer' : 'happy', won || warm ? 'joy' : 'wave'), h('h2', null, title), won ? h('div', { class: 'du-prize' }, `+1 🏆  +${WIN_STARS} ⭐`) : null,
          h('div', { class: 'du-vs', style: warm ? { gridTemplateColumns: '1fr' } : {} }, h('div', { class: won ? 'first' : '' }, L('Bé', 'You'), h('b', null, secs(mine) + L(' giây', ' s'))), plan ? h('div', { class: won ? '' : 'first' }, 'ISA', h('b', null, secs(plan.total) + L(' giây', ' s'))) : null),
          h('p', null, msg), h('button', { class: 'btn', onclick: again }, warm ? L('Vào đấu', 'Race!') : L('Đấu tiếp', 'Race again')), h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); open(api, o.g, o.s); } }, L('Đổi lớp', 'Change grade'))),
        h('div', { class: 'card' }, h('div', { class: 'du-key' }, h('span', null, h('i'), L('Bé (giây)', 'You (s)')), plan ? h('span', null, h('i', { class: 'r' }), L('ISA (giây)', 'ISA (s)')) : null), h('div', { class: 'du-rows' }, ...rows), h('div', { class: 'du-pace', style: { marginTop: '12px' } }, L('Nên luyện thêm: ', 'Practise more: ') + api.tx(...qs[w].name))))));
    if (won || warm) api.sfx.win(); api.speak(title + ' ' + msg);
  }

  window.Duel = { open, css, _t: { BANK, makeRound, isaPlan, learn, settle, predict, fresh, N } };
})();
