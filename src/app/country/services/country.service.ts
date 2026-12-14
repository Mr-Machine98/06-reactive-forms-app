import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Country } from '../interfaces/country.interface';
import { combineLatest, Observable, of } from 'rxjs';

@Injectable({providedIn: 'root'})
export class CountryService {

    private baseUrl = 'https://api.restcountries.com/countries/v5';
    private http = inject(HttpClient);

    // /region/Americas?response_fields=cca3,names.common,borders
    // /countries/v5/codes.alpha_3/CAN

    private _regions = [
        'Africa',
        'Americas',
        'Asia',
        'Europe',
        'Oceania'
    ];

    public get regions(): string[] {
        return [...this._regions];
    }

    public getCountriesByRegion(region: string) : Observable<Country> {
        if (!region) return of();
        const url = `${this.baseUrl}/region/${region}?response_fields=codes.alpha_3,names.common,borders`;
        return this.http.get<Country>(url, { headers: { 'Authorization': 'Bearer rc_live_d7bd22e9443147b0ab74d71848d565cc' } });
    }

    public getCountryByAlphaCode(alphaCode: string) : Observable<Country> {
        if (!alphaCode) return of();
        const url = `${this.baseUrl}/codes.alpha_3/${alphaCode}`;
        return this.http.get<Country>(url, { headers: { 'Authorization': 'Bearer rc_live_d7bd22e9443147b0ab74d71848d565cc' } });
    }

    public getCountryNamesByAlphaCodeArray(countryCodes: string[]) {
        if (!countryCodes || countryCodes.length === 0) return of();
        const requests = countryCodes.map(code => this.getCountryByAlphaCode(code));
        return combineLatest(requests);
    }
}