// Runtime flag values the vulnerable features reveal when exploited.
// Read from environment variables so the flags can be changed without touching the code.
// The defaults match solutions/FLAGS.md.
const DEFAULTS = {
  0: 'CMCTF{r0b0ts_t0ld_m3_wh3r3_t0_l00k}',
  1: 'CMCTF{sql_qu0t3s_br34k_l0g1ns}',
  2: 'CMCTF{un10n_s3l3ct_4ll_th3_th1ngs}',
  3: 'CMCTF{p1p3s_4nd_1fs_b34t_bl4ckl1sts}',
  4: 'CMCTF{1d0r_0rd3rs_4r3_publ1c}',
  5: 'CMCTF{h1dd3n_1s_n0t_pr0t3ct3d}',
  6: 'CMCTF{m4ss_4ss1gnm3nt_pr0m0t10n}',
  7: 'CMCTF{r3fl3ct3d_scr1pt_3ch0}',
  10: 'CMCTF{w34k_p4ssw0rd_cr4ck3d}',
  11: 'CMCTF{r3m3mb3r_m3_c00k13_f0rg3d}',
  12: 'CMCTF{f0rg3d_t0k3n_byp4ss_w1n}',
};
module.exports = (id) => process.env[`FLAG_${id}`] || DEFAULTS[id];
