// Dummy data for the demo. Fixed values so every request returns the same flights.
import { AircraftMetadata, Airport } from './flights-to-thailand.types';

export const AIRPORTS = {
  VCE: { iata: 'VCE', airport: 'Venice Marco Polo Airport', city: 'Venice' },
  LJU: {
    iata: 'LJU',
    airport: 'Ljubljana Jože Pučnik Airport',
    city: 'Ljubljana',
  },
  DXB: { iata: 'DXB', airport: 'Dubai International Airport', city: 'Dubai' },
  DOH: { iata: 'DOH', airport: 'Hamad International Airport', city: 'Doha' },
  IST: { iata: 'IST', airport: 'Istanbul Airport', city: 'Istanbul' },
  BKK: { iata: 'BKK', airport: 'Suvarnabhumi Airport', city: 'Bangkok' },
  KBV: { iata: 'KBV', airport: 'Krabi International Airport', city: 'Krabi' },
  HKT: { iata: 'HKT', airport: 'Phuket International Airport', city: 'Phuket' },
  CNX: {
    iata: 'CNX',
    airport: 'Chiang Mai International Airport',
    city: 'Chiang Mai',
  },
} satisfies Record<string, Airport>;

export type AirportCode = keyof typeof AIRPORTS;

export const AIRLINES = {
  EK: { name: 'Emirates', iata: 'EK', hub: 'DXB' },
  QR: { name: 'Qatar Airways', iata: 'QR', hub: 'DOH' },
  TK: { name: 'Turkish Airlines', iata: 'TK', hub: 'IST' },
} satisfies Record<string, { name: string; iata: string; hub: AirportCode }>;

export type AirlineCode = keyof typeof AIRLINES;

/** Aircraft flying the first leg from Venice or Ljubljana, owned by the operating airline. */
export const AIRCRAFT: Record<string, AircraftMetadata> = {
  'A6-EQC': {
    registration: 'A6-EQC',
    manufacturer: 'Boeing',
    model: '777-300ER',
    type: 'B77W',
    owner: 'Emirates',
    serialNumber: 'SN10412',
    built: '2017-04',
    icao24: '896431',
  },
  'A6-ENR': {
    registration: 'A6-ENR',
    manufacturer: 'Boeing',
    model: '777-300ER',
    type: 'B77W',
    owner: 'Emirates',
    serialNumber: 'SN10388',
    built: '2014-10',
    icao24: '8963e2',
  },
  'A7-ALV': {
    registration: 'A7-ALV',
    manufacturer: 'Airbus',
    model: 'A350-900',
    type: 'A359',
    owner: 'Qatar Airways',
    serialNumber: 'SN20177',
    built: '2017-06',
    icao24: '06a1d4',
  },
  'A7-BCQ': {
    registration: 'A7-BCQ',
    manufacturer: 'Boeing',
    model: '787-8',
    type: 'B788',
    owner: 'Qatar Airways',
    serialNumber: 'SN20145',
    built: '2015-11',
    icao24: '06a1b2',
  },
  'TC-LSK': {
    registration: 'TC-LSK',
    manufacturer: 'Airbus',
    model: 'A321neo',
    type: 'A21N',
    owner: 'Turkish Airlines',
    serialNumber: 'SN30521',
    built: '2019-03',
    icao24: '4bb8a6',
  },
  'TC-JSF': {
    registration: 'TC-JSF',
    manufacturer: 'Airbus',
    model: 'A321-200',
    type: 'A321',
    owner: 'Turkish Airlines',
    serialNumber: 'SN30264',
    built: '2015-02',
    icao24: '4bab47',
  },
};

/** Typical total journey time including the connection, in minutes. */
export const JOURNEY_MINUTES: Record<string, number> = {
  'VCE-BKK': 790,
  'VCE-HKT': 870,
  'VCE-KBV': 915,
  'VCE-CNX': 940,
  'LJU-BKK': 805,
  'LJU-HKT': 885,
  'LJU-KBV': 930,
  'LJU-CNX': 955,
};

export interface ScheduleEntry {
  airline: AirlineCode;
  flightNumber: string;
  from: AirportCode;
  to: AirportCode;
  aircraft: string;
  /** Days after today (UTC) the flight departs */
  dayOffset: number;
  /** Departure time in UTC, HH:MM */
  departureUtc: string;
}

export const SCHEDULE: ScheduleEntry[] = [
  {
    airline: 'EK',
    flightNumber: 'EK136',
    from: 'VCE',
    to: 'BKK',
    aircraft: 'A6-EQC',
    dayOffset: 1,
    departureUtc: '14:10',
  },
  {
    airline: 'QR',
    flightNumber: 'QR126',
    from: 'VCE',
    to: 'BKK',
    aircraft: 'A7-ALV',
    dayOffset: 1,
    departureUtc: '16:35',
  },
  {
    airline: 'TK',
    flightNumber: 'TK1058',
    from: 'LJU',
    to: 'BKK',
    aircraft: 'TC-LSK',
    dayOffset: 2,
    departureUtc: '05:20',
  },
  {
    airline: 'EK',
    flightNumber: 'EK136',
    from: 'VCE',
    to: 'HKT',
    aircraft: 'A6-ENR',
    dayOffset: 3,
    departureUtc: '14:10',
  },
  {
    airline: 'TK',
    flightNumber: 'TK1872',
    from: 'VCE',
    to: 'KBV',
    aircraft: 'TC-JSF',
    dayOffset: 4,
    departureUtc: '10:45',
  },
  {
    airline: 'QR',
    flightNumber: 'QR126',
    from: 'VCE',
    to: 'KBV',
    aircraft: 'A7-BCQ',
    dayOffset: 5,
    departureUtc: '16:35',
  },
  {
    airline: 'TK',
    flightNumber: 'TK1058',
    from: 'LJU',
    to: 'KBV',
    aircraft: 'TC-LSK',
    dayOffset: 6,
    departureUtc: '05:20',
  },
  {
    airline: 'EK',
    flightNumber: 'EK136',
    from: 'VCE',
    to: 'BKK',
    aircraft: 'A6-EQC',
    dayOffset: 7,
    departureUtc: '14:10',
  },
  {
    airline: 'TK',
    flightNumber: 'TK1058',
    from: 'LJU',
    to: 'HKT',
    aircraft: 'TC-JSF',
    dayOffset: 8,
    departureUtc: '05:20',
  },
  {
    airline: 'QR',
    flightNumber: 'QR126',
    from: 'VCE',
    to: 'CNX',
    aircraft: 'A7-ALV',
    dayOffset: 9,
    departureUtc: '16:35',
  },
  {
    airline: 'TK',
    flightNumber: 'TK1872',
    from: 'VCE',
    to: 'BKK',
    aircraft: 'TC-JSF',
    dayOffset: 10,
    departureUtc: '10:45',
  },
  {
    airline: 'EK',
    flightNumber: 'EK136',
    from: 'VCE',
    to: 'KBV',
    aircraft: 'A6-ENR',
    dayOffset: 11,
    departureUtc: '14:10',
  },
  {
    airline: 'TK',
    flightNumber: 'TK1058',
    from: 'LJU',
    to: 'CNX',
    aircraft: 'TC-LSK',
    dayOffset: 12,
    departureUtc: '05:20',
  },
  {
    airline: 'QR',
    flightNumber: 'QR126',
    from: 'VCE',
    to: 'HKT',
    aircraft: 'A7-BCQ',
    dayOffset: 13,
    departureUtc: '16:35',
  },
  {
    airline: 'EK',
    flightNumber: 'EK136',
    from: 'VCE',
    to: 'BKK',
    aircraft: 'A6-EQC',
    dayOffset: 14,
    departureUtc: '14:10',
  },
];
