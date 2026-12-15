// Runtime flag values the vulnerable features reveal when exploited.
// Read from environment variables so the flags can be changed without touching the code.
// The defaults match solutions/FLAGS.md.
const DEFAULTS = {
  0: 'CMCTF{r0b0ts_t0ld_m3_wh3r3_t0_l00k}',
  1: 'CMCTF{sql_qu0t3s_br34k_l0g1ns}',
  2: 'CMCTF{un10n_s3l3ct_4ll_th3_th1ngs}',
  3: 'CMCTF{p1p3s_4nd_1fs_b34t_bl4ckl1sts}',
  7: 'CMCTF{r3fl3ct3d_scr1pt_3ch0}',
  10: 'CMCTF{p4ssw0rd123_1s_n0t_s4f3}',
  11: 'CMCTF{b4s364_1s_n0t_3ncrypt10n}',
  12: 'CMCTF{jwt_n0n3_0f_y0ur_bus1n3ss}',
};
module.exports = (id) => process.env[`FLAG_${id}`] || DEFAULTS[id];
