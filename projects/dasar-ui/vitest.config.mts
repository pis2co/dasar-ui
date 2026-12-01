// Runs one test file at a time. With many files in parallel, a few heavy calendar,
// datepicker and menu tests pass the 5000ms limit on a busy machine. No test is skipped
// and the time limit is unchanged
export default {
  test: {
    maxWorkers: 1,
    fileParallelism: false,
  },
};
