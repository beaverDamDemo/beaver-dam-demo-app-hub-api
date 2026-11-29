import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import {
  AIRCRAFT,
  AIRLINES,
  AIRPORTS,
  JOURNEY_MINUTES,
  SCHEDULE,
  ScheduleEntry,
} from './flights-to-thailand.data';
import { FlightWithMetadata } from './flights-to-thailand.types';

export type { Flight, FlightWithMetadata } from './flights-to-thailand.types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** ISO 8601 UTC without milliseconds, e.g. 2026-12-01T14:10:00Z */
const toIso = (date: Date) => date.toISOString().replace('.000Z', 'Z');

@Injectable()
export class FlightsToThailandService {
  constructor(private http: HttpService) {}

  /**
   * Returns the same dummy flights on every call. Dates are relative to today
   * (UTC), so the flights always lie in the coming two weeks.
   */
  getFlightsToThailand(now: Date = new Date()): FlightWithMetadata[] {
    const todayUtc = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
    );
    return SCHEDULE.map((entry) => this.buildFlight(entry, todayUtc));
  }

  private buildFlight(
    entry: ScheduleEntry,
    todayUtc: number,
  ): FlightWithMetadata {
    const airline = AIRLINES[entry.airline];
    const aircraft = AIRCRAFT[entry.aircraft];
    const durationMinutes = JOURNEY_MINUTES[`${entry.from}-${entry.to}`];

    const [hours, minutes] = entry.departureUtc.split(':').map(Number);
    const departure = new Date(
      todayUtc + entry.dayOffset * DAY_MS + (hours * 60 + minutes) * 60_000,
    );
    const arrival = new Date(departure.getTime() + durationMinutes * 60_000);

    return {
      airline: { name: airline.name, iata: airline.iata },
      flight: { number: entry.flightNumber },
      aircraft: {
        icao24: aircraft.icao24,
        registration: aircraft.registration,
      },
      departure: { ...AIRPORTS[entry.from], scheduled: toIso(departure) },
      stopover: AIRPORTS[airline.hub],
      arrival: { ...AIRPORTS[entry.to], scheduled: toIso(arrival) },
      durationMinutes,
      aircraftMetadata: aircraft,
    };
  }
}
