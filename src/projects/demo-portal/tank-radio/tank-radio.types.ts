export const CHANNELS = [
  'intercom',
  'platoon',
  'company',
  'artillery',
] as const;

/**
 * intercom: inside one tank, between its crew
 * platoon: between the tanks of the platoon
 * company: platoon to company HQ (Hammer 6) and the infantry
 * artillery: fire missions with the guns (Thunder)
 */
export type Channel = (typeof CHANNELS)[number];

export type Priority = 'routine' | 'priority' | 'urgent';

export interface Speaker {
  callsign: string;
  role: string;
}

export interface ScenarioInfo {
  id: string;
  title: string;
}

/** One line of a scenario, as written in the script. */
export type ScenarioLine = Omit<ScriptLine, 'scenario'>;

/** One line of the full script, tagged with its scenario. */
export interface ScriptLine {
  scenario: ScenarioInfo;
  /** Pause before this line is sent, in milliseconds */
  delayMs: number;
  channel: Channel;
  from: Speaker;
  to: string;
  priority: Priority;
  text: string;
  /** The listener (company HQ) can acknowledge this message */
  requiresAck?: boolean;
  /** What HQ answers when acknowledged */
  ackReply?: string;
}

/** A message as sent to clients. */
export interface RadioMessage {
  id: number;
  /** ISO 8601 UTC */
  timestamp: string;
  /** Which battle this message belongs to */
  scenario: ScenarioInfo;
  channel: Channel;
  from: Speaker;
  to: string;
  priority: Priority;
  text: string;
  requiresAck: boolean;
  acknowledged: boolean;
  /** 'listener' for HQ replies triggered by a client acknowledging */
  source: 'script' | 'listener';
  /** For listener replies: the message that was acknowledged */
  replyTo?: number;
}

export type RadioEvent =
  | { type: 'message'; message: RadioMessage }
  | { type: 'acknowledged'; messageId: number };
