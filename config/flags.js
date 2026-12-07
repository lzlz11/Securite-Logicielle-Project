// Runtime flag values the vulnerable features reveal when exploited.
// Read from environment variables so the flags can be changed without touching the code.
// The defaults match solutions/FLAGS.md.
const DEFAULTS = {
  0: 'CMCTF{r0b0ts_t0ld_m3_wh3r3_t0_l00k}',
};
module.exports = (id) => process.env[`FLAG_${id}`] || DEFAULTS[id];
