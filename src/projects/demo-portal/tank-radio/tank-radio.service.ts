import { Injectable, OnModuleDestroy } from '@nestjs/common';
import {
  DEFAULT_ACK_REPLY,
  LISTENER,
  LOOP_PAUSE_MS,
  SCRIPT,
} from './tank-radio.script';
import {
  Channel,
  RadioEvent,
  RadioMessage,
  ScriptLine,
} from './tank-radio.types';

const HISTORY_SIZE = 50;

export type AckResult =
  | { ok: true }
  | { ok: false; error: 'not_found' | 'not_required' | 'already_acknowledged' };

/**
 * Plays the scripted scenario on a loop and keeps recent history.
 * One shared battle: every listener hears the same messages at the same time.
 */
@Injectable()
export class TankRadioService implements OnModuleDestroy {
  private readonly listeners = new Set<(event: RadioEvent) => void>();
  private readonly history: RadioMessage[] = [];
  /** Scripted HQ reply per message id, for messages that have one */
  private readonly ackReplies = new Map<number, string>();
  private nextId = 1;
  private step = 0;
  private timer: NodeJS.Timeout | null = null;

  /** TANK_RADIO_SPEED=2 plays twice as fast; useful for testing. */
  private readonly speed = Number(process.env.TANK_RADIO_SPEED) || 1;

  get isRunning(): boolean {
    return this.timer !== null;
  }

  subscribe(listener: (event: RadioEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Starts or resumes the scenario. Does nothing if it is already running. */
  start(): void {
    if (!this.isRunning) this.scheduleNext();
  }

  /** Pauses the scenario; start() resumes at the same line. */
  stop(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  getHistory(channels: readonly Channel[]): RadioMessage[] {
    return this.history.filter((m) => channels.includes(m.channel));
  }

  /** Marks a message as acknowledged and sends HQ's reply on the same channel. */
  acknowledge(messageId: number): AckResult {
    const message = this.history.find((m) => m.id === messageId);
    if (!message) return { ok: false, error: 'not_found' };
    if (!message.requiresAck) return { ok: false, error: 'not_required' };
    if (message.acknowledged) {
      return { ok: false, error: 'already_acknowledged' };
    }

    message.acknowledged = true;
    this.emit({ type: 'acknowledged', messageId });

    this.publish({
      scenario: message.scenario,
      channel: message.channel,
      from: LISTENER,
      to: message.from.callsign,
      priority: message.priority,
      text:
        this.ackReplies.get(message.id) ??
        `${message.from.callsign}, Hammer 6. ${DEFAULT_ACK_REPLY}`,
      requiresAck: false,
      acknowledged: false,
      source: 'listener',
      replyTo: message.id,
    });
    return { ok: true };
  }

  onModuleDestroy(): void {
    this.stop();
  }

  private scheduleNext(): void {
    const line = SCRIPT[this.step];
    const loopPause = this.step === 0 && this.nextId > 1 ? LOOP_PAUSE_MS : 0;

    this.timer = setTimeout(
      () => {
        this.publishLine(line);
        this.step = (this.step + 1) % SCRIPT.length;
        this.scheduleNext();
      },
      (line.delayMs + loopPause) / this.speed,
    );
  }

  private publishLine(line: ScriptLine): void {
    const message = this.publish({
      scenario: line.scenario,
      channel: line.channel,
      from: line.from,
      to: line.to,
      priority: line.priority,
      text: line.text,
      requiresAck: line.requiresAck ?? false,
      acknowledged: false,
      source: 'script',
    });
    if (line.ackReply) this.ackReplies.set(message.id, line.ackReply);
  }

  private publish(
    fields: Omit<RadioMessage, 'id' | 'timestamp'>,
  ): RadioMessage {
    const message: RadioMessage = {
      id: this.nextId++,
      timestamp: new Date().toISOString(),
      ...fields,
    };
    this.history.push(message);
    if (this.history.length > HISTORY_SIZE) {
      const dropped = this.history.shift();
      if (dropped) this.ackReplies.delete(dropped.id);
    }
    this.emit({ type: 'message', message });
    return message;
  }

  private emit(event: RadioEvent): void {
    for (const listener of this.listeners) listener(event);
  }
}
