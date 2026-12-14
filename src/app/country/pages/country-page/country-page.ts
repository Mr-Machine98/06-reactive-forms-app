import { JsonPipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CountryService } from '../../services/country.service';
import { Country, Object, Meta } from '../../interfaces/country.interface';
import { filter, of, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-country-page',
  imports: [ReactiveFormsModule, JsonPipe],
  templateUrl: './country-page.html',
})
export class CountryPage {

  fb = inject(FormBuilder);
  countryService = inject(CountryService);
  regions = signal(this.countryService.regions);
  countriesByRegion = signal<Object[]>([]);
  borders = signal<Object[][]>([]);

  myForm = this.fb.group({
    region: ['', Validators.required],
    country: ['', Validators.required],
    border: ['', Validators.required]
  });

  onFormChanged = effect((onCleanup) => {
    const regionSuscription = this.onRegionChanged();
    const countrySubscription = this.onCountryChanged();
    onCleanup(() => {
      regionSuscription?.unsubscribe()
      countrySubscription?.unsubscribe()
      console.log('regionSuscription unsubscribed');
    });
  });

  onRegionChanged() {
    return this.myForm
      .get('region')!
      .valueChanges
      .pipe(
        tap(() => this.myForm.get('country')?.reset('')),
        tap(() => this.myForm.get('border')?.reset('')),
        tap(() => {
          this.borders.set([]);
          this.countriesByRegion.set([]);
        }),
        switchMap(region => this.countryService.getCountriesByRegion(region ?? ''))
      ).subscribe(countries => {
        this.countriesByRegion.set(countries.data.objects);
      });
  }

  onCountryChanged() {
    return this.myForm
      .get('country')!
      .valueChanges
      .pipe(
        tap(() => this.myForm.get('border')?.reset('')),
        filter(value => value!.length > 0),
        switchMap(alphaCode => this.countryService.getCountryByAlphaCode(alphaCode ?? '')),
        switchMap(country => this.countryService.getCountryNamesByAlphaCodeArray(country.data.objects[0].borders))
      )
      .subscribe(country => {
        this.borders.set(country.map(c => c.data.objects));
      });
  }

}
