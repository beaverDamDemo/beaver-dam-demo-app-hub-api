import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Namespace, Socket } from 'socket.io';
import { allowedOrigins } from '../../../cors';
import { AckResult, TankRadioService } from './tank-radio.service';
import { CHANNELS, Channel } from './tank-radio.types';

/**
 * Socket.IO namespace /demo-portal/tank-radio
 *
 * Server -> client:
 *   history       RadioMessage[]  recent messages on the joined channels
 *   message       RadioMessage    a new message
 *   acknowledged  { messageId }   a message was acknowledged by a listener
 *
 * Client -> server (reply comes back as the Socket.IO ack callback):
 *   join          { channels: Channel[] | 'all' }  -> { ok, channels } | { ok: false, error }
 *   acknowledge   { messageId: number }            -> { ok } | { ok: false, error }
 */
@WebSocketGateway({
  namespace: '/demo-portal/tank-radio',
  cors: { origin: allowedOrigins, credentials: true },
})
export class TankRadioGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  private server!: Namespace;

  private connectedClients = 0;

  constructor(private readonly radio: TankRadioService) {}

  afterInit(): void {
    this.radio.subscribe((event) => {
      if (event.type === 'message') {
        this.server.to(event.message.channel).emit('message', event.message);
      } else {
        this.server.emit('acknowledged', { messageId: event.messageId });
      }
    });
  }

  handleConnection(client: Socket): void {
    this.connectedClients++;
    void client.join([...CHANNELS]);
    client.emit('history', this.radio.getHistory(CHANNELS));
    this.radio.start();
  }

  handleDisconnect(): void {
    this.connectedClients--;
    // Nobody is listening: pause the battle until someone connects again.
    if (this.connectedClients <= 0) {
      this.connectedClients = 0;
      this.radio.stop();
    }
  }

  @SubscribeMessage('join')
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: unknown,
  ): { ok: true; channels: Channel[] } | { ok: false; error: string } {
    const channels = parseChannels(body);
    if (!channels) {
      return {
        ok: false,
        error: `channels must be 'all' or a list of: ${CHANNELS.join(', ')}`,
      };
    }

    for (const channel of CHANNELS) void client.leave(channel);
    void client.join(channels);
    client.emit('history', this.radio.getHistory(channels));
    return { ok: true, channels };
  }

  @SubscribeMessage('acknowledge')
  handleAcknowledge(
    @MessageBody() body: unknown,
  ): AckResult | { ok: false; error: 'invalid_message_id' } {
    const messageId = (body as { messageId?: unknown } | null)?.messageId;
    if (typeof messageId !== 'number' || !Number.isInteger(messageId)) {
      return { ok: false, error: 'invalid_message_id' };
    }
    return this.radio.acknowledge(messageId);
  }
}

function parseChannels(body: unknown): Channel[] | null {
  const value = (body as { channels?: unknown } | null)?.channels;
  if (value === 'all') return [...CHANNELS];
  if (!Array.isArray(value) || value.length === 0) return null;
  if (!value.every((c) => CHANNELS.includes(c as Channel))) return null;
  return [...new Set(value as Channel[])];
}
