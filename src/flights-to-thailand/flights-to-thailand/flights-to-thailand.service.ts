export interface FlightWithMetadata extends Flight {
  aircraftMetadata: {
    registration: string;
    manufacturer: string;
    model: string;
    type: string;
    owner: string;
    serialNumber: string;
    built: string;
    icao24: string;
  };
}
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';

export interface Flight {
  airline?: any;
  flight?: any;
  aircraft?: any;
  departure?: any;
  arrival?: any;
  aircraftModel?: string; // <-- enriched field
}

@Injectable()
export class FlightsToThailandService {
  constructor(private http: HttpService) {}

  getFlightsToThailand(): FlightWithMetadata[] {
    // Dummy data: 15 flights from Venice or Ljubljana to Thailand (mostly Bangkok and Krabi)
    const departures = [
      { city: 'Venice', iata: 'VCE', airport: 'Venice Marco Polo Airport' },
      {
        city: 'Ljubljana',
        iata: 'LJU',
        airport: 'Ljubljana Jože Pučnik Airport',
      },
    ];
    const arrivals = [
      { city: 'Bangkok', iata: 'BKK', airport: 'Suvarnabhumi Airport' },
      { city: 'Bangkok', iata: 'BKK', airport: 'Suvarnabhumi Airport' }, // bias
      { city: 'Krabi', iata: 'KBV', airport: 'Krabi International Airport' },
      { city: 'Krabi', iata: 'KBV', airport: 'Krabi International Airport' }, // bias
      { city: 'Phuket', iata: 'HKT', airport: 'Phuket International Airport' },
      {
        city: 'Chiang Mai',
        iata: 'CNX',
        airport: 'Chiang Mai International Airport',
      },
    ];
    const airlines = [
      { name: 'Thai Airways', iata: 'TG' },
      { name: 'Emirates', iata: 'EK' },
      { name: 'Qatar Airways', iata: 'QR' },
      { name: 'Turkish Airlines', iata: 'TK' },
      { name: 'Singapore Airlines', iata: 'SQ' },
    ];
    // Generate 15 random ICAO24 codes (hex, 6 chars)
    const randomIcao24 = () =>
      Array.from(
        { length: 6 },
        () => '0123456789ABCDEF'[Math.floor(Math.random() * 16)],
      )
        .join('')
        .toLowerCase();
    const flights: Flight[] = Array.from({ length: 15 }, (_, i) => {
      const dep = departures[Math.floor(Math.random() * departures.length)];
      const arr = arrivals[Math.floor(Math.random() * arrivals.length)];
      const airline = airlines[Math.floor(Math.random() * airlines.length)];
      const icao24 = randomIcao24();
      return {
        airline: { name: airline.name, iata: airline.iata },
        flight: {
          number: `${airline.iata}${Math.floor(1000 + Math.random() * 9000)}`,
        },
        aircraft: {
          icao24,
          registration: `HS-${String.fromCharCode(65 + i)}${i}`,
        },
        departure: {
          airport: dep.airport,
          iata: dep.iata,
          city: dep.city,
          scheduled: `2026-05-${String(10 + i).padStart(2, '0')}T0${i % 10}:00:00Z`,
        },
        arrival: {
          airport: arr.airport,
          iata: arr.iata,
          city: arr.city,
          scheduled: `2026-05-${String(10 + i).padStart(2, '0')}T${(i % 10) + 6}:00:00Z`,
        },
      };
    });
    // For each flight, generate realistic dummy aircraft metadata
    const manufacturers = ['Boeing', 'Airbus', 'Embraer', 'Bombardier', 'ATR'];
    const models = [
      '737-800',
      'A320-200',
      'A350-900',
      '787-9',
      'E190',
      'CRJ900',
      'ATR 72-600',
    ];
    const types = ['B738', 'A320', 'A359', 'B789', 'E190', 'CRJ9', 'AT76'];
    const owners = [
      'Thai Airways',
      'Bangkok Airways',
      'Emirates',
      'Qatar Airways',
      'Singapore Airlines',
    ];
    const enriched = flights.map((flight, i) => {
      const manufacturer = manufacturers[i % manufacturers.length];
      const model = models[i % models.length];
      const type = types[i % types.length];
      const owner = owners[i % owners.length];
      const registration =
        flight.aircraft?.registration ||
        `HS-${String.fromCharCode(65 + i)}${i}`;
      const serialNumber = `SN${10000 + i * 7}`;
      const built = `20${16 + (i % 10)}-0${1 + (i % 9)}`;
      return {
        ...flight,
        aircraftMetadata: {
          registration,
          manufacturer,
          model,
          type,
          owner,
          serialNumber,
          built,
          icao24: flight.aircraft?.icao24 || 'unknown',
        },
      };
    });
    return enriched;
  }
}
