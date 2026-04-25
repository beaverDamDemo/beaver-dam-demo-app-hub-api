import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface Flight {
  airline?: string;
  flightNumber?: string;
  from?: string;
  to?: string;
  departureTime?: string;
  arrivalTime?: string;
  duration?: string;
  aircraft?: string;
  status?: string;

  arrival?: {
    iata?: string;
  };
}

@Injectable()
export class FlightsToThailandService {
  private readonly API_URL = 'http://api.aviationstack.com/v1/flights';

  private readonly THAILAND_IATA = [
    'BKK',
    'DMK',
    'HKT',
    'CNX',
    'USM',
    'KBV',
    'CEI',
  ];

  constructor(private http: HttpService) {}

  async getFlightsToThailand(): Promise<Flight[]> {
    const params = {
      access_key: process.env.AVIATION_STACK_API_KEY,
      dep_iata: 'LJU,VCE', // free tier doesn't support OR well, so we filter manually
    };

    const response = await firstValueFrom(
      this.http.get(this.API_URL, { params }),
    );

    const flights = (response.data?.data ?? []) as Flight[];

    // Filter manually for Thailand arrivals
    return flights.filter((f) => {
      const iata = f.arrival?.iata;
      return (
        typeof iata === 'string' &&
        this.THAILAND_IATA.includes(iata.toUpperCase())
      );
    });
  }
}
