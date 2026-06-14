import * as cliProgress from 'cli-progress';

type Update = {
  nowNum?: number;
  text?: string;
  status?: string;
};

export class CliProgress {
  private bar;

  create() {
    this.bar = new cliProgress.SingleBar(
      {
        clearOnComplete: false,
        hideCursor: true,
        format:
          '{status} [{bar}] {percentage}% | ETA: {eta}s | {value}/{total} | {text}',
        barCompleteChar: '\u2588',
        barIncompleteChar: '\u2591',
      },
      cliProgress.Presets.shades_classic,
    );
  }

  setTotal(value: number) {
    this.bar.setTotal(value);
  }

  stop() {
    this.bar.stop();
  }

  start(totalNum: number, payload?: any) {
    this.bar.start(totalNum, 0, {
      ...payload,
      status: 'progress',
    });
  }

  update({ nowNum, text, status }: Update) {
    this.bar.update(nowNum, {
      text,
      status,
    });
  }

  increment(payload?: any) {
    this.bar.increment(payload);
  }
}
