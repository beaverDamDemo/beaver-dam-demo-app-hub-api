import { TankRadioService } from './tank-radio.service';
import { LOOP_PAUSE_MS, SCENARIOS, SCRIPT } from './tank-radio.script';
import { RadioEvent, RadioMessage } from './tank-radio.types';

describe('TankRadioService', () => {
  let service: TankRadioService;
  let events: RadioEvent[];

  const messages = () =>
    events
      .filter((e) => e.type === 'message')
      .map((e) => (e as { message: RadioMessage }).message);

  const playLines = (count: number, from = 0) => {
    for (let i = from; i < from + count; i++) {
      jest.advanceTimersByTime(SCRIPT[i % SCRIPT.length].delayMs);
    }
  };

  beforeEach(() => {
    jest.useFakeTimers();
    service = new TankRadioService();
    events = [];
    service.subscribe((e) => events.push(e));
  });

  afterEach(() => {
    service.stop();
    jest.useRealTimers();
  });

  it('plays the script in order with increasing ids', () => {
    service.start();
    playLines(3);

    expect(messages().map((m) => m.text)).toEqual(
      SCRIPT.slice(0, 3).map((l) => l.text),
    );
    expect(messages().map((m) => m.id)).toEqual([1, 2, 3]);
    expect(messages().every((m) => m.source === 'script')).toBe(true);
  });

  it('pauses on stop and resumes at the same line', () => {
    service.start();
    playLines(2);
    service.stop();
    jest.advanceTimersByTime(60_000);
    expect(messages()).toHaveLength(2);

    service.start();
    playLines(1, 2);
    expect(messages()[2].text).toBe(SCRIPT[2].text);
  });

  it('loops with a pause after the last line', () => {
    service.start();
    playLines(SCRIPT.length);
    expect(messages()).toHaveLength(SCRIPT.length);

    jest.advanceTimersByTime(SCRIPT[0].delayMs);
    expect(messages()).toHaveLength(SCRIPT.length);
    jest.advanceTimersByTime(LOOP_PAUSE_MS);
    expect(messages().at(-1)?.text).toBe(SCRIPT[0].text);
  });

  it('acknowledges a message once and sends the scripted HQ reply', () => {
    const ackIndex = SCRIPT.findIndex((l) => l.requiresAck);
    service.start();
    playLines(ackIndex + 1);
    const target = messages()[ackIndex];

    expect(service.acknowledge(target.id)).toEqual({ ok: true });
    expect(events).toContainEqual({
      type: 'acknowledged',
      messageId: target.id,
    });

    const reply = messages().at(-1)!;
    expect(reply).toMatchObject({
      source: 'listener',
      replyTo: target.id,
      channel: target.channel,
      to: target.from.callsign,
      text: SCRIPT[ackIndex].ackReply,
    });

    expect(service.acknowledge(target.id)).toEqual({
      ok: false,
      error: 'already_acknowledged',
    });
  });

  it('rejects acknowledging unknown or non-ack messages', () => {
    service.start();
    playLines(1);
    expect(service.acknowledge(999)).toEqual({ ok: false, error: 'not_found' });
    expect(service.acknowledge(messages()[0].id)).toEqual({
      ok: false,
      error: 'not_required',
    });
  });

  it('plays the scenarios one after another, each tagged with its scenario', () => {
    service.start();
    playLines(SCRIPT.length);

    const ids = [...new Set(messages().map((m) => m.scenario.id))];
    expect(ids).toEqual(SCENARIOS.map((s) => s.id));
    const firstOfSecond = SCENARIOS[0].lines.length;
    expect(messages()[firstOfSecond].text).toBe(SCENARIOS[1].lines[0].text);
    expect(SCRIPT[firstOfSecond].delayMs).toBe(
      SCENARIOS[1].lines[0].delayMs + LOOP_PAUSE_MS,
    );
  });

  it('acknowledges messages in every scenario', () => {
    service.start();
    const acked: RadioMessage[] = [];
    for (let i = 0; i < SCRIPT.length; i++) {
      playLines(1, i);
      const m = messages().at(-1)!;
      if (!m.requiresAck) continue;
      expect(service.acknowledge(m.id)).toEqual({ ok: true });
      expect(messages().at(-1)).toMatchObject({
        replyTo: m.id,
        scenario: m.scenario,
      });
      acked.push(m);
    }
    expect(new Set(acked.map((m) => m.scenario.id)).size).toBe(
      SCENARIOS.length,
    );
  });

  it('filters history by channel', () => {
    service.start();
    playLines(6);
    const intercom = service.getHistory(['intercom']);
    expect(intercom.length).toBeGreaterThan(0);
    expect(intercom.every((m) => m.channel === 'intercom')).toBe(true);
  });
});
