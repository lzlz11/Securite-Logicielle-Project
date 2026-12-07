// Cucumber profile. Scenarios tagged @posix need a POSIX shell and are skipped on Windows.
module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    require: ['features/support/**/*.js', 'features/step_definitions/**/*.js'],
    tags: process.platform === 'win32' ? 'not @posix' : '',
    format: ['progress'],
  },
};
