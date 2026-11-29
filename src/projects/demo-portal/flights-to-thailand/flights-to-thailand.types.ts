export interface Airport {
  iata: string;
  airport: string;
  city: string;
}

export interface FlightEndpoint extends Airport {
  /** ISO 8601 UTC timestamp, e.g. 2026-12-01T14:10:00Z */
  scheduled: string;
}

export interface Flight {
  airline: { name: string; iata: string };
  flight: { number: string };
  aircraft: { icao24: string; registration: string };
  departure: FlightEndpoint;
  /** Connection airport; none of these routes are non-stop */
  stopover: Airport;
  arrival: FlightEndpoint;
  durationMinutes: number;
}

export interface AircraftMetadata {
  registration: string;
  manufacturer: string;
  model: string;
  /** ICAO type designator, e.g. B77W */
  type: string;
  owner: string;
  serialNumber: string;
  /** Year and month of delivery, YYYY-MM */
  built: string;
  icao24: string;
}

export interface FlightWithMetadata extends Flight {
  aircraftMetadata: AircraftMetadata;
}
