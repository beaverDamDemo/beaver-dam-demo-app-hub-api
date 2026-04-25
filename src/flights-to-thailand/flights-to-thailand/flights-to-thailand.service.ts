import { Injectable } from '@nestjs/common';

@Injectable()
export class FlightsToThailandService {
  getFlightsToThailand() {
    return [
      {
        id: 1,
        airline: 'Turkish Airlines',
        flightNumber: 'TK123',
        from: 'LJU',
        to: 'BKK',
        departureTime: '2024-05-01T08:30:00Z',
        arrivalTime: '2024-05-01T22:10:00Z',
        duration: '10h 40m',
        aircraft: 'Boeing 777-300ER',
        status: 'scheduled',
      },
      {
        id: 2,
        airline: 'Qatar Airways',
        flightNumber: 'QR220',
        from: 'VCE',
        to: 'HKT',
        departureTime: '2024-05-02T11:15:00Z',
        arrivalTime: '2024-05-02T23:55:00Z',
        duration: '10h 40m',
        aircraft: 'Airbus A350-900',
        status: 'scheduled',
      },
      {
        id: 3,
        airline: 'Emirates',
        flightNumber: 'EK136',
        from: 'VCE',
        to: 'DMK',
        departureTime: '2024-05-03T14:20:00Z',
        arrivalTime: '2024-05-04T03:10:00Z',
        duration: '10h 50m',
        aircraft: 'Boeing 777-300ER',
        status: 'scheduled',
      },
    ];
  }
}
