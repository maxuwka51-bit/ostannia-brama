// Іконки: кожна складається з намальованих тут знаків (сітка 32×32) і матеріалів, малюється один раз і далі береться з пам’яті.

const O = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 0 ${r * 2} 0a${r} ${q} 0 1 0 ${-r * 2} 0Z`;
const MAT = { // світло, основа, тінь
  m:['#f4f8f6', '#98abb0', '#3d4c52'], s:['#c3cfce', '#6f8184', '#2c383b'], b:['#fff8e2', '#dccfa8', '#7d7152'], r:['#ff9d88', '#c5332a', '#560f11'],
  f:['#ffd76a', '#f4731f', '#96230f'], y:['#fffbd6', '#ffd75a', '#e08a1e'], g:['#fff1c0', '#dba23f', '#694312'], w:['#c49566', '#7d5535', '#38220f'],
  k:['#66747c', '#2c363c', '#0b1013'], i:['#f2feff', '#83d9ea', '#236883'], v:['#f3dcff', '#a65ee2', '#451a72'], l:['#e6fba6', '#7cbd40', '#27541f'], p:['#f6d3ad', '#c08a61', '#663c26']
};
// [матеріал, контур]; «-» на початку — лінія, третім іде її товщина; c — колір самої іконки
const GLYPH = {
  sword: [['m', 'M30 2L28.5 9L14 23.5L9.5 19L23 4Z'], ['-k', 'M27 5L13 20', .8], ['g', 'M5.5 16L17 27.5L14.5 29.5L3.5 18.5Z'], ['w', 'M8.5 21.5L11.5 24.5L7 29L4 26Z'], ['g', O(4.5, 28, 2.6)]],
  tavro: [['w', 'M3 20H29V30H3Z'], ['-k', 'M3 24.5H29M12 20V30M21 20V30', 1], ['w', 'M20 21L17.5 19L25 3L28 4.5Z'], ['m', 'M8 6C13 8 18 7 24.5 4L20 16C16 13 12 13 7 15C5.5 12 6 9 8 6Z']],
  dagger:[['m', 'M27 4L26 12L15 22L10 17L19 7Z'], ['-k', 'M24 7L14 18', .8], ['k', 'M7 15L17 25L15 27L5 17Z'], ['r', 'M9 20L12 23L7 28.5L3.5 25Z']],
  axe:   [['w', 'M7 30L3.5 27L20 5L23.5 7.5Z'], ['m', 'M15 9C14 5 18 1.5 23 2C29 3 31 9 30 16C27 13 23 13 19.5 16Z'], ['-m', 'M29 15C28 9 26 5 20 3', .8]],
  hammer:[['w', 'M6 30L2.5 27L17 11L20.5 14Z'], ['m', 'M11.5 8.5L18.5 1.5L30.5 13.5L23.5 20.5Z'], ['g', 'M15 5L18.5 1.5L21.5 4.5L14.5 11.5L11.5 8.5Z']],
  spear: [['w', 'M4 30.5L1.5 28L21 9L23 11Z'], ['m', 'M31 1L27.5 14.5L22.5 13.5L18.5 9.5L17.5 4.5Z'], ['-k', 'M28 4L22 10', .8], ['r', 'M17 11L21 15L20 21L16.5 17.5L12 16Z']],
  scythe:[['w', 'M9 31L6 30L20 3L23 4.5Z'], ['m', 'M22 3C12 0 4 5 1.5 15C8 9.5 14 9 19 10.5Z'], ['-k', 'M20 5C12 4 7 7 4 11', .8]],
  bow:   [['-b', 'M7 5L27 25', 1], ['w', 'M5 2C22 2 30 10 30 27L26.5 27C26 13 19 6 5 5.5Z'], ['w', 'M4 30L2.5 28.5L21 10L22.5 11.5Z'], ['m', 'M26 7L24 14L19 9Z'], ['r', 'M2 24L7 25L8 30L3.5 30.5Z']],
  arrow: [['w', 'M4.5 29.5L2.5 27.5L22 8L24 10Z'], ['m', 'M30.5 1.5L27 14L18 5Z'], ['r', 'M2 21L9 23L11 30L6 31L1 26Z']],
  shield:[['m', 'M16 1.5L29 6C29.5 18 25 26 16 31C7 26 2.5 18 3 6Z'], ['c', 'M16 5.5L25 9C25 17.5 22 23 16 26.8C10 23 7 17.5 7 9Z'], ['g', 'M14.5 8H17.5V13H22V16H17.5V23H14.5V16H10V13H14.5Z']],
  wall:  [['s', 'M2 9H8V5H13V9H19V5H24V9H30V29H2Z'], ['-k', 'M2 15H30M2 22H30M9 9V15M20 9V15M14 15V22M25 15V22M6 15V22M9 22V29M20 22V29', 1]],
  tower: [['s', 'M8.5 30L10 12H22L23.5 30Z'], ['s', 'M6 13V4H10.5V7.5H14V4H18V7.5H21.5V4H26V13Z'], ['k', 'M13 30V23A3 3 0 0 1 19 23V30Z'], ['y', 'M14.5 15.5H17.5V19.5H14.5Z']],
  gate:  [['s', 'M2 30V15A14 13.5 0 0 1 30 15V30H24.5V16A8.5 8.5 0 0 0 7.5 16V30Z'], ['w', 'M8 30V16A8 8 0 0 1 24 16V30Z'], ['-k', 'M12 9V30M16 8V30M20 9V30M8 18H24M8 25H24', 1.1], ['g', O(16, 21.5, 2)]],
  rock:  [['s', 'M3 21L8 9L17 4L26 9L30 21L23 29L9 29Z'], ['m', 'M8 9L17 4L18 13L11 17Z'], ['k', 'M18 13L30 21L23 29L16 27Z']],
  skull: [['b', 'M16 2C25 2 29.5 8 29 15C28.8 19 27 21.5 24 22.5V29.5H8V22.5C5 21.5 3.2 19 3 15C2.5 8 7 2 16 2Z'], ['k', O(10.3, 14.5, 3.6, 4)], ['k', O(21.7, 14.5, 3.6, 4)], ['k', 'M16 18L18.3 22.5H13.7Z'], ['-k', 'M12 25V29.5M16 25V29.5M20 25V29.5', 1.2]],
  bone:  [['b', 'M7 22L22 7C20 3 24 .5 26.5 3C27.5 4 28 5 28 5C30.5 4.5 32.5 8 30 10C28.5 11.3 26.5 10.5 25 10L10 25C12 29 8 31.5 5.5 29C4.5 28 4 27 4 27C1.5 27.5-.5 24 2 22C3.5 20.7 5.5 21.5 7 22Z']],
  heart: [['r', 'M16 29.5C4 20 1.5 15 1.5 10C1.5 2 12.5 .5 16 8.5C19.5 .5 30.5 2 30.5 10C30.5 15 28 20 16 29.5Z'], ['b', 'M7 6.5C9 5 11 5.2 12 7C9.5 7 7.5 8.5 6.5 11.5C5.5 9.5 5.8 7.6 7 6.5Z']],
  drop:  [['r', 'M16 1C22 11 27 15.5 27 21A11 10.5 0 0 1 5 21C5 15.5 10 11 16 1Z'], ['b', 'M9.5 20C9.5 17 11 15 12.5 13C12 17 12.5 21 15 24.5C11.5 24.5 9.5 22.8 9.5 20Z']],
  pois:  [['v', 'M16 1C22 11 27 15.5 27 21A11 10.5 0 0 1 5 21C5 15.5 10 11 16 1Z'], ['b', 'M16 13C20 13 22 15.5 22 18.5C22 20.5 21 21.5 20 22V25H12V22C11 21.5 10 20.5 10 18.5C10 15.5 12 13 16 13Z'], ['k', O(13.6, 18.6, 1.6)], ['k', O(18.4, 18.6, 1.6)]],
  flame: [['f', 'M18 1C19 9 28 12 28 21C28 27.5 22.5 31 16 31C9 31 4 27 4 20.5C4 15 7.5 13 8.5 7.5C11 9.5 12.5 11 12.7 13.5C16 10.5 18 6.5 18 1Z'], ['y', 'M16 30.5C11.5 30.5 9 27.5 10 24C11 20.5 14.5 20 15.5 14.5C20 18.5 22 21.5 22 25C22 28.5 19.5 30.5 16 30.5Z']],
  snow:  [['-i', 'M16 2V30M4 9L28 23M28 9L4 23', 2.2], ['-i', 'M12 4L16 8L20 4M12 28L16 24L20 28M4 14L9.5 12L8.5 6M28 14L22.5 12L23.5 6M4 18L9.5 20L8.5 26M28 18L22.5 20L23.5 26', 1.7], ['i', O(16, 16, 3)]],
  bolt:  [['y', 'M20 1L5 18H13.5L10 31L27.5 12.5H18Z']],
  eye:   [['b', 'M1 16C8 4.5 24 4.5 31 16C24 27.5 8 27.5 1 16Z'], ['c', O(16, 16, 7.2)], ['k', O(16, 16, 3.4, 5)], ['b', O(13.6, 12.8, 1.6)]],
  moon:  [['b', 'M21 2A14.5 14.5 0 1 0 30 22.5A12.5 12.5 0 0 1 21 2Z']],
  sun:   [['-y', 'M16 1V6M16 26V31M1 16H6M26 16H31M5.4 5.4L9 9M23 23L26.6 26.6M26.6 5.4L23 9M9 23L5.4 26.6', 2.4], ['g', O(16, 16, 7.6)]],
  star:  [['g', 'M16 1.5L20.3 11.2L30.8 12.2L22.8 19.1L25.2 29.4L16 24L6.8 29.4L9.2 19.1L1.2 12.2L11.7 11.2Z']],
  crown: [['g', 'M4 23L1.5 7.5L9.5 13.5L16 3L22.5 13.5L30.5 7.5L28 23Z'], ['g', 'M4 24.5H28V29H4Z'], ['r', O(16, 19, 2.6)], ['i', O(8.6, 20, 1.6)], ['i', O(23.4, 20, 1.6)]],
  coin:  [['g', O(16, 16, 14)], ['-k', O(16, 16, 10.5), .9], ['y', 'M16 7.5L18.6 13.4L24.5 16L18.6 18.6L16 24.5L13.4 18.6L7.5 16L13.4 13.4Z']],
  coins: [['g', O(10, 24, 8.5, 5)], ['g', O(10, 19, 8.5, 5)], ['g', O(21.5, 22, 8.5, 5)], ['g', O(21.5, 17, 8.5, 5)], ['g', O(15, 11, 8.5, 5)], ['y', O(15, 10.5, 4.5, 2.4)]],
  bag:   [['w', 'M12 9C5 14 2 20 3 25C4 30 28 30 29 25C30 20 27 14 20 9Z'], ['w', 'M10 3L14 5L16 2L18 5L22 3L20 9H12Z'], ['-g', 'M11 9.3H21', 2], ['g', O(16, 20, 4.5)]],
  chest: [['w', 'M3 14C3 7 6 4 10 4H22C26 4 29 7 29 14Z'], ['w', 'M3 15.5H29V28H3Z'], ['-g', 'M9 4.5V28M23 4.5V28M3 15H29', 1.8], ['g', 'M13 12.5H19V20H13Z'], ['k', O(16, 16, 1.4)]],
  gem:   [['c', 'M9 3H23L30.5 12L16 30.5L1.5 12Z'], ['-b', 'M1.5 12H30.5M9 3L11.5 12L16 30M23 3L20.5 12L16 30M11.5 12L16 3L20.5 12', .8]],
  ring:  [['g', 'M16 10A10.5 10.5 0 1 0 16 31A10.5 10.5 0 0 0 16 10ZM16 14A6.5 6.5 0 1 1 16 27A6.5 6.5 0 0 1 16 14Z'], ['c', 'M11 1.5H21L24 6L16 13.5L8 6Z']],
  key:   [['g', 'M12.5 16.5L27 2L30 5L27.5 7.5L29.5 9.5L26.5 12.5L24.5 10.5L15.5 19.5Z'], ['g', 'M9 14A8 8 0 1 0 9 30A8 8 0 0 0 9 14ZM9 18.5A3.6 3.6 0 1 1 9 25.7A3.6 3.6 0 0 1 9 18.5Z']],
  hour:  [['i', 'M7 5H25C25 12 19 14 18 16C19 18 25 20 25 27H7C7 20 13 18 14 16C13 14 7 12 7 5Z'], ['g', 'M9.5 26.5C10.5 22.5 14 21.5 16 19C18 21.5 21.5 22.5 22.5 26.5Z'], ['g', 'M11 9H21C19.5 12 17.3 13 16 15C14.7 13 12.5 12 11 9Z'], ['w', 'M4 1.5H28V5.5H4Z'], ['w', 'M4 26.5H28V30.5H4Z']],
  book:  [['c', 'M3 4L16 7L29 4V26L16 30L3 26Z'], ['b', 'M5 3C9 2.5 13 3.5 16 6C19 3.5 23 2.5 27 3V23.5C23 23 19 24 16 26.5C13 24 9 23 5 23.5Z'], ['-k', 'M16 6V26.5M8 8.5L13 9.8M8 13L13 14.3M8 17.5L13 18.8M24 8.5L19 9.8M24 13L19 14.3M24 17.5L19 18.8', .9]],
  scroll:[['b', 'M7 4H26V25H7Z'], ['b', 'M4 2.5H28A2.6 2.6 0 0 1 28 7.5H4A2.6 2.6 0 0 1 4 2.5Z'], ['b', 'M4 24.5H28A2.6 2.6 0 0 1 28 29.5H4A2.6 2.6 0 0 1 4 24.5Z'], ['-k', 'M10.5 11H22.5M10.5 15H22.5M10.5 19H18', 1.1], ['r', O(21, 20, 2.4)]],
  potion:[['i', 'M12 7H20V13C26 16 28 20 27.5 24C27 28.5 23 30.5 16 30.5C9 30.5 5 28.5 4.5 24C4 20 6 16 12 13Z'], ['c', 'M6 21H26C27 26 24 28.8 16 28.8C8 28.8 5 26 6 21Z'], ['w', 'M11 1.5H21V7H11Z'], ['b', O(12, 24.5, 1.5)], ['b', O(18.5, 23.3, 1)]],
  horn:  [['b', 'M2 9C10 8 15 13 17 19C19 24 24 26 30 23C28 31 17 32 11.5 25.5C7.5 20.5 7.5 15 2 13Z'], ['g', 'M1 7.5L5 6.5L7 14L2.5 15Z'], ['g', 'M13 18L17.5 15.5L19.5 21L15 24.5Z']],
  drum:  [['r', 'M4 9H28L26 26C23 29.5 9 29.5 6 26Z'], ['-g', 'M4.5 11L10 27L16 12L22 27L27.5 11', 1.3], ['b', O(16, 9, 13, 5)]],
  flag:  [['w', 'M5 1.5H8.5V31H5Z'], ['c', 'M8.5 3H29L24 10.5L29 18H8.5Z'], ['g', O(6.7, 2.5, 2.4)], ['b', 'M14 7L15.7 10L19 10.5L16.5 12.5L17 16L14 14L11 16L11.7 12.5L9.5 10.5L12.5 10Z']],
  claw:  [['r', 'M5 2C12 9 14 19 11 30C7 21 4 12 5 2Z'], ['r', 'M14 1C21 9 23 20 19.5 31C15.5 21 13 11 14 1Z'], ['r', 'M23 2C30 9 31 19 28 29C24 21 22 12 23 2Z']],
  fist:  [['p', 'M6 13C6 9 8 7 11 8C11 5 15 4 17 6.5C18 4 22.5 4.5 23 7.5C26 6.5 28.5 8.5 28.5 12V20C28.5 26 25 30 18 30C11 30 6 26 6 20Z'], ['-k', 'M11.3 8.5V15M17 7V15M23 8V15M6 16C12 15 16 16 17 20C17 23 12 23 9 21', 1.1]],
  hand:  [['p', 'M8 18V7A2 2 0 0 1 12 7V4A2 2 0 0 1 16 4V3A2 2 0 0 1 20 4V6A2 2 0 0 1 24 7V16L27 13C29 12 31 14 30 16L25 26C23 29.5 20 31 16 31C11 31 8 27 8 23Z'], ['-k', 'M12 7V15M16 4V15M20 5V15', 1]],
  gaunt: [['m', 'M7 14L8 7L12 5L13 3L17 3L18 5L22 5.5L25 9L26 17L22 23V30H9V22Z'], ['-k', 'M12 5L12.5 14M17 4L17 14M22 6L21.5 14M7 15H26M9 24H22', 1.1]],
  arm:   [['p', 'M3 29C2 20 5 14 11 13L10 5C10 2 17 1 18 4L19 12C26 12 30 17 29 23C28 29 20 30 14 28C11 30 7 31 3 29Z'], ['-k', 'M19 12C15 13 13 15 12 18M22 24C19 26 16 26 13 25', 1.1]],
  fang:  [['b', 'M4 3H13C14 13 12 22 7.5 30C4 22 3 13 4 3Z'], ['b', 'M19 3H28C29 13 28 22 24.5 30C20 22 18 13 19 3Z'], ['r', 'M5.5 23H10L7.5 30Z'], ['r', 'M22 23H27L24.5 30Z']],
  mouth: [['r', 'M1 14C8 4 24 4 31 14C27 27 5 27 1 14Z'], ['k', 'M4 14C10 9 22 9 28 14C24 22 8 22 4 14Z'], ['b', 'M6 12.5L10.5 11L9.5 17Z'], ['b', 'M12 10.6L16.5 10.4L14.5 16.5Z'], ['b', 'M18 10.5L23 11.3L21 17Z'], ['b', 'M9 19L13 20.3L11.5 15.5Z'], ['b', 'M16 20.4L20.5 19.8L18.5 15Z']],
  wing:  [['c', 'M1.5 4C11 5 21 8 30.5 3C30 13 27.5 20 23 29C21 23 18 21.5 14.5 26C13.5 20.5 10.5 18.5 6 20C8 14 5.5 8.5 1.5 4Z'], ['-k', 'M30 4C24 12 23 20 23 28M30 4C21 11 16 17 14.5 25M30 4C20 9 11 13 6.5 19', .9]],
  feather:[['b', 'M29 2C19 2 9 8 7 19L10 23C21 22 29 14 29 2Z'], ['-w', 'M27 4L4 30', 1.4], ['-k', 'M20 11L15 9M16 15L11 13M20 11L22 16M16 15L18 20', .8]],
  snake: [['-l', 'M25 8C18 2 10 8 14 13C18 18 27 17 25 23C23 29 12 28 5 25', 4.6], ['l', 'M20 3C25 1 30 4 30 8C30 12 25 13 21 11Z'], ['r', O(26, 6.6, 1.3)], ['-r', 'M29.5 9L31.5 12', 1]],
  chain: [['-m', 'M4 22A5 5 0 0 1 4 16L10 10A5 5 0 0 1 17 17L14 20', 3.4], ['-m', 'M28 10A5 5 0 0 1 28 16L22 22A5 5 0 0 1 15 15L18 12', 3.4]],
  bullet:[['g', 'M4.5 21L14 11.5L20.5 18L11 27.5C9.5 29 7 28 5.5 26.5S3 22.5 4.5 21Z'], ['m', 'M15.5 10L21 5C25 2 29 3 29 3S30 7 27 11L22 16.5Z'], ['-k', 'M14 11.5L20.5 18', 1]],
  gun:   [['m', 'M1.5 8H29.5V15H17L16 18H11L9 28.5H2.5L5 15H1.5Z'], ['w', 'M5.5 16H10.5L8.5 28H3.5Z'], ['-k', 'M10 11H27M22 8V11', 1]],
  shur:  [['m', 'M29 2C30 9 25 15 15 22L10 17C16 9 22 3 29 2Z'], ['-k', 'M26 5L14 18', .9], ['c', 'M8 15L17 24L14 26L6 18Z'], ['w', 'M9 20L12 23L5 30L2 27Z']],
  bomb:  [['k', O(14, 19, 11.5)], ['k', 'M18 6L23.5 9.5L21.5 13L16 9.5Z'], ['-w', 'M21 8C22 4 25 3 27 4', 1.6], ['y', 'M28 0L29 3L32 4L29 5.5L28.5 9L26.5 6L23.5 5.5L26 3.5Z'], ['b', O(9.5, 14.5, 2)]],
  staff: [['w', 'M5 31L2 29L18 11L20.5 13Z'], ['g', 'M14 12C14 6 18 2 24 3L22 6L28 8L26 10C28 15 24 19 18 17Z'], ['c', O(22, 10, 5.4)], ['b', O(20.4, 8.4, 1.4)]],
  spiral:[['-c', 'M16 16C16 13 20 13 20 17C20 22 11 22 11 16C11 8 25 8 25 17C25 28 6 28 6 15C6 9 9 5 13 3', 3]],
  target:[['b', O(16, 16, 13)], ['r', O(16, 16, 10)], ['b', O(16, 16, 6.4)], ['r', O(16, 16, 3)], ['-k', 'M16 0V8M16 24V32M0 16H8M24 16H32', 1.6]],
  up:    [['l', 'M16 1.5L29 15.5H21.5V30H10.5V15.5H3Z']],
  boot:  [['w', 'M8 2H19V17L28 22C30.5 23.5 30 28 29 29H7C6 20 8 12 8 2Z'], ['k', 'M6.5 27H30V30.5H6.5Z'], ['-g', 'M8 8H19M8 12H19', 1.3]],
  anvil: [['k', 'M1.5 9H9V6H30V12C25 12 22 14 21 18H23L26 26H8L11 18H13C12 14 6 14 1.5 9Z'], ['m', 'M9 6H30V9H9Z'], ['y', 'M17 0L18 3L21 2L19 5H15L13 2L16 3Z']],
  pick:  [['w', 'M6 30L3 27L18 11L21 14Z'], ['m', 'M8 4C16 1 24 4 27.5 8.5C31 12 31.5 19 29.5 25C28 18 25 14 21.5 11.5C18 8.5 14 6.5 8 4Z']],
  plus:  [['l', 'M11.5 2.5H20.5V11.5H29.5V20.5H20.5V29.5H11.5V20.5H2.5V11.5H11.5Z']],
  tomb:  [['s', 'M6 29V12A10 10 0 0 1 26 12V29Z'], ['k', 'M14.8 9H17.2V13H21V15.4H17.2V23H14.8V15.4H11V13H14.8Z'], ['l', 'M2 30C5 25 8 27 10 29C13 25 17 27 19 29C22 25 27 25 30 30Z']],
  ghost: [['i', 'M16 2C24 2 27 8 27 14V29L23 26L19.5 30L16 26.5L12.5 30L9 26L5 29V14C5 8 8 2 16 2Z'], ['k', O(11.8, 13, 2.4, 3.2)], ['k', O(20.2, 13, 2.4, 3.2)], ['k', O(16, 20, 2, 2.8)]],
  tongue:[['-r', 'M4 5C14 3 18 9 15 14C12 19 17 23 22 21', 5], ['r', 'M20 17C25 16 27 18 31 14C31 19 29 21 26 21.5C29 23 30 25 29 29C26 25 23 25 19 24Z']],
  horns: [['r', 'M16 9C22 9 25 13 24 19C23 25 20 30 16 30.5C12 30 9 25 8 19C7 13 10 9 16 9Z'], ['b', 'M9 13C3 12 1 7 3 1.5C5 6 8 7.5 12.5 9Z'], ['b', 'M23 13C29 12 31 7 29 1.5C27 6 24 7.5 19.5 9Z'], ['y', 'M10.5 16L15 18.5L11.5 20Z'], ['y', 'M21.5 16L17 18.5L20.5 20Z'], ['-k', 'M12 25H20', 1.2]],
  root:  [['l', 'M16 3C24 3 29 9 29 16C22 17 16 13 16 3Z'], ['l', 'M15 12C8 11 3 15 2 22C9 24 15 20 15 12Z'], ['-w', 'M14 31C15 24 14 17 20 9', 2]],
  helmet:[['m', 'M16 2C24 2 27.5 8 27.5 15V27L20 30.5L16 26L12 30.5L4.5 27V15C4.5 8 8 2 16 2Z'], ['k', 'M7 14H14.5V17.5H7Z'], ['k', 'M17.5 14H25V17.5H17.5Z'], ['g', 'M14.8 2H17.2V24H14.8Z']],
  scales:[['g', 'M14.8 3H17.2V27H14.8Z'], ['g', 'M9 27H23V30.5H9Z'], ['-g', 'M4 7H28M4.5 7L1.5 17M4.5 7L10 17M27.5 7L22 17M27.5 7L30.5 17', 1.3], ['g', 'M0 17H12C11 23 1 23 0 17Z'], ['g', 'M20 17H32C31 23 21 23 20 17Z']],
  bell:  [['g', 'M16 3C23 3 24 9 24.5 15C25 20 27 22 29 25H3C5 22 7 20 7.5 15C8 9 9 3 16 3Z'], ['g', O(16, 27.5, 3)], ['-k', 'M7.5 19H24.5', 1]],
  gear:  [['m', 'M13.5 1.5H18.5L19.3 5.4L22.4 6.7L25.7 4.4L29.2 8L27 11.3L28.2 14.3L31 15V19L27.3 19.9L26 22.8L28 26.2L24.6 29L21.3 26.9L18.6 28L17.8 31H13L12.3 27.7L9.3 26.4L6 28.4L2.9 25L4.9 21.8L3.8 18.8L.5 18V13.4L4 12.6L5.2 9.8L3.2 6.4L6.6 3.2L9.8 5.2L12.6 4.2ZM16 11A5.2 5.2 0 1 0 16 21.4A5.2 5.2 0 0 0 16 11Z']],
  wheel: [['k', O(16, 16, 14.5)], ['m', O(16, 16, 9.5)], ['k', O(16, 16, 7)], ['-m', 'M16 9V23M9 16H23M11 11L21 21M21 11L11 21', 1.2], ['r', O(16, 16, 2.6)]],
  lock:  [['-m', 'M9 15V10A7 7 0 0 1 23 10V15', 3.4], ['g', 'M4.5 14H27.5V30H4.5Z'], ['k', 'M14.5 20.5A2.2 2.2 0 1 1 17.5 20.5L18.4 26H13.6Z']],
  orb:   [['c', O(16, 16, 13.5)], ['b', O(11, 10, 3.6, 2.6)], ['-b', 'M6 20C11 26 20 26.5 26 20', 1]],
  pool:  [['v', O(16, 22, 14.5, 8)], ['l', O(12, 21, 3, 1.8)], ['v', O(20, 12, 3.4)], ['v', O(12, 6, 2.2)], ['b', O(21, 23, 2, 1.2)]],
  rune:  [['s', 'M7 2H25L29 9V25L24 30.5H8L3 25V9Z'], ['-c', 'M11 26V7L21 13L11 18M16 17L22 26', 2.4]],
  man:   [['c', O(16, 8, 6)], ['c', 'M4 30C4 20 9 16 16 16C23 16 28 20 28 30Z']],
  wind:  [['-i', 'M2 11H19C25 11 25 3 20 3C17 3 16 5 17 7M2 17H26C32 17 31 26 26 25C24 24.6 23.5 23 24 22M4 23H15C20 23 20 30 15.5 30C13 30 12 28 13 26.5', 2.4]],
  dice:  [['b', 'M16 1.5L29.5 8V23L16 30.5L2.5 23V8Z'], ['-k', 'M2.5 8L16 14.5L29.5 8M16 14.5V30.5', 1], ['r', O(16, 8, 2.2, 1.5)], ['k', O(7, 15, 1.4, 2)], ['k', O(11.5, 22.5, 1.4, 2)], ['k', O(20, 18, 1.4, 2)], ['k', O(25.5, 20, 1.4, 2)], ['k', O(22.7, 24.5, 1.4, 2)]],
  mirror:[['g', O(16, 12.5, 11.5, 12)], ['i', O(16, 12.5, 8.4, 9)], ['g', 'M14 24H18L19 31.5H13Z'], ['-b', 'M11 14L18 7M14 17L21 10', 1.2]],
  cup:   [['g', 'M7 3H25C25 13 22 18 17.8 19V25H23V30H9V25H14.2V19C10 18 7 13 7 3Z'], ['-g', 'M7 6H2.5C2.5 12 5 14 8.5 14M25 6H29.5C29.5 12 27 14 23.5 14', 1.8], ['r', O(16, 9.5, 2.4)]],
  cloud: [['c', 'M7 25A6 6 0 0 1 6 13.5A8 8 0 0 1 20.5 9A7 7 0 0 1 27 14.5A5.5 5.5 0 0 1 26 25Z'], ['-c', 'M5 29H21M12 32H27', 1.6]],
  person:[['k', 'M16 1.5C21 1.5 23 6 22 11C27 14 29 21 29 31H3C3 21 5 14 10 11C9 6 11 1.5 16 1.5Z'], ['r', O(13.6, 7.5, 1.1)], ['r', O(18.4, 7.5, 1.1)]],
  spike: [['m', 'M6 1.5L10.5 29H1.5Z'], ['m', 'M26 1.5L30.5 29H21.5Z'], ['m', 'M16 5L22 30H10Z'], ['r', 'M16 5L18 13L16 16L14 13Z']],
  trowel:[['s', 'M3 18H16V29H3Z'], ['s', 'M17.5 18H30V29H17.5Z'], ['s', 'M9 8H23V16.5H9Z'], ['-k', 'M5 21H12M20 21H27M12 11H19', .9]],
  quake: [['s', 'M1 20H31V30H1Z'], ['k', 'M12 20L17 24L14 26L18 30L21 30L18 26L21 24L17 20Z'], ['f', 'M16 2L19 9L27 6L22 13L29 18H3L10 13L5 6L13 9Z']],
  wave:  [['f', 'M1 30C3 21 4 12 9 4C10 9 13 10 13 14C15 9 18 6 19 1C22 7 23 9 23 13C26 11 27 9 28 7C31 14 31 23 31 30Z'], ['y', 'M5 30C6 24 9 20 10 16C12 20 14 20 15 23C17 19 19 17 19 14C22 19 26 23 26 30Z']],
  hound: [['m', 'M2 24C2 15 7 9 14 8L17 1.5L20 7L25 4L24 11L31 15L30 19L22 20C22 25 18 30 11 30C6 30 2 28 2 24Z'], ['r', O(21, 12.6, 1.6)], ['b', 'M24 19.5L25.5 23L27 19.2Z'], ['b', 'M28 18.8L29 22L30.3 18Z']],
  meteor:[['f', 'M31 1C25 3 16 5 10 11L20 22C27 15 29 8 31 1Z'], ['y', 'M27 5C21 7 16 9 12.5 13L18.5 19.5C23 15 25.5 10 27 5Z'], ['s', O(11, 20.5, 9.5)], ['k', O(8, 22.5, 2.4)], ['k', O(14, 18, 1.6)], ['k', O(13.5, 25, 1.4)]],
  pillar:[['s', 'M4 2H28V7L24 9H8L4 7Z'], ['s', 'M9 9H23V24H9Z'], ['s', 'M8 24H24L28 26V30.5H4V26Z'], ['-k', 'M12.5 9V24M16 9V24M19.5 9V24', 1]],
  web:   [['-b', 'M16 1V31M1 16H31M5 5L27 27M27 5L5 27', 1], ['-b', 'M16 10L20 12L22 16L20 20L16 22L12 20L10 16L12 12ZM16 4L24.5 7.5L28 16L24.5 24.5L16 28L7.5 24.5L4 16L7.5 7.5Z', 1]],
  sail:  [['c', 'M3 8C8 4 13 11 18 8C22 5.5 26 6 29 8V25C26 23 22 22.5 18 25C13 28 8 21 3 25Z'], ['g', 'M1 3H4V31H1Z'], ['b', O(16, 15.5, 4)], ['k', O(14.6, 15.2, 1)], ['k', O(17.4, 15.2, 1)]],
  inf:   [['-c', 'M16 16C12 9 3 8 3 16C3 24 12 23 16 16C20 9 29 8 29 16C29 24 20 23 16 16Z', 3.4]]
};

const hexs = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixc = (a, b, t) => '#' + hexs(a).map((v, i) => Math.round(v + (hexs(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const ICACHE = {};
// spec: «знак», «знак дрібний», «x:знак» навхрест, «2:знак» пара, «3:знак» віяло; дрібний лягає в кут
function iconURL(spec, c = '#dcae5c') {
  const id = spec + c; if (ICACHE[id]) return ICACHE[id];
  const S = 96, cv2 = document.createElement('canvas'); cv2.width = cv2.height = S; const g = cv2.getContext('2d');
  let seed = 7; for (const q of id) seed = (seed * 31 + q.charCodeAt(0)) % 2147483647; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  g.fillStyle = mixc(c, '#070b0d', .86); g.fillRect(0, 0, S, S);
  const cx0 = 48 + (r() - .5) * 16, cy0 = 42 + (r() - .5) * 14, z = g.createRadialGradient(cx0, cy0, 2, 48, 48, 62);
  z.addColorStop(0, mixc(c, '#20282b', .22)); z.addColorStop(.5, mixc(c, '#0a1013', .66)); z.addColorStop(1, '#05080a'); g.fillStyle = z; g.fillRect(0, 0, S, S);
  const kind = seed % 3; g.strokeStyle = mixc(c, '#ffffff', .25); g.globalAlpha = .16; g.lineWidth = 3; // промені, кола або подряпини в тлі
  if (kind === 0) for (let i = 0; i < 12; i++) { const a = i * .5236 + r() * .2; g.beginPath(); g.moveTo(cx0 + Math.cos(a) * 18, cy0 + Math.sin(a) * 18); g.lineTo(cx0 + Math.cos(a) * 80, cy0 + Math.sin(a) * 80); g.stroke(); }
  if (kind === 1) for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(cx0, cy0, i * 13 + r() * 4, r() * 6, r() * 6 + 3.6); g.stroke(); }
  if (kind === 2) for (let i = 0; i < 9; i++) { const x = r() * 110 - 10, y = r() * 96; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22 + r() * 20, y - 26 - r() * 20); g.stroke(); }
  g.globalAlpha = .5; for (let i = 0; i < 14; i++) { g.fillStyle = mixc(c, '#ffffff', r() * .7); const q = 1 + r() * 1.6; g.fillRect(r() * S, r() * S, q, q); } g.globalAlpha = 1;
  const ty = [mixc(c, '#ffffff', .62), c, mixc(c, '#000000', .62)];
  const put = (name, x, y, s, rot = 0, fx = 1, glow = 1) => {
    const L = GLYPH[name]; if (!L) throw Error('немає знака ' + name);
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * fx, s); g.translate(-16, -16); g.lineJoin = g.lineCap = 'round';
    const T = L.map(([m, d, w]) => [m[0] === '-', m.replace('-', ''), new Path2D(d), w]);
    if (glow) { g.shadowColor = '#000'; g.shadowBlur = 9; g.shadowOffsetY = 3; }
    for (const [ln, , p, w] of T) { g.strokeStyle = '#05080a'; g.lineWidth = ln ? w + 2.2 : 2.6; if (!ln || w > 1.5) g.stroke(p); }
    g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0;
    for (const [ln, m, p, w] of T) {
      const [a, b, d] = m === 'c' ? ty : MAT[m], q = g.createLinearGradient(5, 1, 25, 31); q.addColorStop(0, a); q.addColorStop(.42, b); q.addColorStop(1, d);
      if (ln) { g.strokeStyle = m === 'k' ? 'rgba(6,9,11,.75)' : q; g.lineWidth = w; g.stroke(p); continue; }
      g.fillStyle = q; g.fill(p, 'evenodd'); g.save(); g.clip(p, 'evenodd');
      g.lineWidth = 1.5; g.globalAlpha = .62; g.strokeStyle = a; g.translate(.75, .75); g.stroke(p); g.globalAlpha = .5; g.strokeStyle = d; g.translate(-1.5, -1.5); g.stroke(p); g.restore();
    }
    g.restore();
  };
  let [main, sub] = spec.split(' '), op = ''; if (main[1] === ':') { op = main[0]; main = main.slice(2); }
  const dx = sub ? -5 : 0, dy = sub ? -5 : 0;
  if (op === 'x') { put(main, 48 + dx, 48 + dy, 2.25, 0, -1); put(main, 48 + dx, 48 + dy, 2.25); }
  else if (op === '2') { put(main, 36 + dx * .6, 40 + dy, 1.7, -.12); put(main, 60 + dx * .6, 56 + dy, 1.7, .12); }
  else if (op === '3') { put(main, 28, 44 + dy, 1.4, -.45); put(main, 68, 44 + dy, 1.4, .45); put(main, 48, 54 + dy, 1.65); }
  else put(main, 48 + dx, 48 + dy, sub ? 2.2 : 2.4);
  if (sub) put(sub, 72, 71, 1.12);
  const v = g.createRadialGradient(48, 44, 40, 48, 48, 70); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, S, S);
  return ICACHE[id] = cv2.toDataURL();
}
const icon = (spec, c, s = 48) => `<img class="gl" alt="" src="${iconURL(spec, c)}" width="${s}" height="${s}">`;

// ---------- що намальовано на чому ----------
const PICO = { // перки
  power:'arm', master:'sword star', haste:'boot wind', crit:'eye target', critd:'target bolt', rel:'hand bullet', spec:'staff star', cd:'hour bolt', rico:'arrow spiral', save:'bag bullet',
  brute:'fist up', last:'bullet skull', drill:'drum', maraud:'bag coin', twin:'2:arrow', weak:'person target', lucky:'dice star', reckless:'boot flame', capgob:'2:pillar',
  venom:'pois up', wilt:'root pois', lore:'scroll pois', spread:'skull pois', myc:'tower plus', sticky:'pool lock', toxic:'heart pois', capmush:'3:snake',
  stone:'eye rock', fist:'gaunt rock', skin:'shield rock', mason:'trowel coin', pick:'pick helmet', bulwark:'wall heart', deny:'shield lock', mono:'pillar up', capgarg:'quake rock',
  giant:'sword up', cleave:'sword wind', hunt:'horns coin', bleed:'claw drop', tavro:'tavro drop', wrath:'sword moon', beast:'horns skull', capguts:'helmet flame',
  haunt:'ghost skull', deep:'snow ghost', echo:'bell wind', thrift:'coins ghost', bite:'fang snow', dread:'ghost eye', grudge:'tomb flame', thin:'hand wall', capghost:'hand tomb',
  stare:'eye flame', blaze:'flame up', warm:'heart flame', smith:'anvil', boom:'bomb skull', fury:'skull flame', temper:'horns hour', heat:'chain flame', capimp:'wheel flame',
  sharin:'eye shur', fan:'3:shur', trophy:'cup feather', ember:'shur flame', genj:'eye spiral', susan:'wing shield', clone:'2:shur', hate:'feather flame', capmad:'meteor',
  seal:'hound horn', fang:'fang drop', thirst:'cup drop', nose:'hound chest', exec:'axe skull', pack:'2:hound', frenzy:'drop dice', hunger:'moon fang', capbat:'hound drop',
  gulp:'mouth up', volt:'tongue bolt', mark:'eye horn', omni:'eye book', fork:'3:tongue', slay:'crown skull', mirror:'mirror eye', surge:'mouth bolt', capeye:'mouth skull',
  mast:'x:sword', body:'arm shield', nerv:'snow target', soul9:'orb star',
  gob1:'arm rock', gob2:'arrow target', gob3:'tower heart', gob4:'hammer crown', gob5:'scroll horn', gob6:'fist flame',
  mush1:'drop pois', mush2:'cloud pois', mush3:'gate root', mush4:'snake star', mush5:'chest potion', mush6:'potion inf',
  garg1:'wing rock', garg2:'tower star', garg3:'pillar shield', garg4:'hammer shield', garg5:'3:dagger', garg6:'rock inf',
  guts1:'gaunt', guts2:'x:sword skull', guts3:'sword horns', guts4:'shield heart', guts5:'moon sword', guts6:'rune drop',
  ghost1:'scythe snow', ghost2:'bell skull', ghost3:'coin skull', ghost4:'scythe horns', ghost5:'person wall', ghost6:'scythe inf',
  imp1:'chain', imp2:'wave pois', imp3:'wheel wind', imp4:'chain horns', imp5:'wheel boot', imp6:'scroll flame',
  mad1:'shur anvil', mad2:'eye star', mad3:'wing star', mad4:'shur horns', mad5:'hand shur', mad6:'eye inf',
  bat1:'bullet moon', bat2:'heart target', bat3:'cup heart', bat4:'gun horns', bat5:'hound star', bat6:'heart inf',
  eye1:'tongue arm', eye2:'3:fang', eye3:'mouth pool', eye4:'mouth horns', eye5:'book eye', eye6:'mouth inf'
};
const REICO = {
  dmg:'x:sword star', boss:'crown sword', rate:'hand wind', rl:'gear hand', crit:'eye hour', critd:'skull target', spec:'staff ghost', dot:'potion skull', rage:'horns flame', cd:'hour spiral',
  hp:'wall drop', arm:'gate shield', heal:'root plus', spike:'spike mouth', shield:'shield star', rep:'trowel moon', weak:'person snow',
  lv:'scroll up', pal:'3:man', gold:'chest coin', loot:'coins hand', xp:'book bolt', rar:'gem star', lab:'potion book', bag:'bag up', wall:'tower trowel', med:'anvil coin', stone:'gem root', seal:'star tomb',
  first:'sun sword', exec:'scythe skull', lance:'x:spear', ammo:'bullet plus', twin:'2:arrow', rico:'mirror arrow', mercy:'snow skull', blast:'bomb skull', lead:'crown star', long:'hour flame',
  wrath:'drum flame', mud:'boot web', tired:'hand chain', block:'shield lock', thorn:'spike claw', arrow:'shield arrow', kneel:'person crown', last:'gate heart', regen:'heart root', feast:'cup drop', fort:'rock up', mend:'hammer coin', dusk:'moon hour',
  cost:'trowel coin', hire:'horn man', pay:'coins heart', sell:'scales coin', drop:'bag star', temper:'anvil flame', born:'star book', stall:'chest up'
};
const LABICO = { // по чотири малюнки на кожен ряд, від першого ярусу до четвертого
  war0:['dagger', 'sword', 'x:axe', 'sword bolt'], war1:['axe drop', 'target', 'axe horns', 'target flame'], war2:['spear', 'horns spear', 'crown axe', 'skull crown'], wark:['drop bolt', 'skull axe', '2:dagger drop', 'meteor skull'],
  wall0:['trowel', 'wall', 'tower', 'tower crown'], wall1:['shield', 'gaunt shield', 'helmet', 'helmet crown'], wall2:['hammer', 'hammer moon', 'trowel plus', 'gate plus'], wallk:['shield rune', 'spike', 'heart gate', 'gate crown'],
  mag0:['rune', 'staff', 'staff bolt', 'orb crown'], mag1:['hour', 'hour wind', 'spiral hour', 'hour star'], mag2:['pois', 'potion flame', 'claw pois', 'skull pool'], magk:['bolt hour', 'horn star', 'ghost heart', 'book star'],
  gold0:['coin', 'coins', 'bag coins', 'chest'], gold1:['scales', 'trowel scales', 'wall coin', 'tower coin'], gold2:['eye coin', 'ring', 'gem', 'gem crown'], goldk:['sail coin', 'bag lock', 'cup coins', 'chest dagger'],
  wis0:['scroll', 'scroll sword', 'book', 'book crown'], wis1:['drum hand', 'boot', 'wind sword', 'gear bolt'], wis2:['bone', 'bone target', 'heart dagger', 'eye bone'], wisk:['tomb book', 'sun', '2:man star', 'sun eye'],
  dark0:['moon', 'claw', 'horns', 'horns crown'], dark1:['flame', 'flame claw', 'wave', 'wave skull'], dark2:['hand skull', 'person chain', 'web', 'web skull'], darkk:['cloud', 'flame hour', 'bomb ghost', 'chain crown']
};
const labIco = id => id === 'inf' ? 'inf' : LABICO[LNODE[id].b + id.slice(-1)][LNODE[id].g];
