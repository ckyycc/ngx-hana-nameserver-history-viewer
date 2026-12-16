import { makeEnvironmentProviders, importProvidersFrom } from '@angular/core';
import { OwlDateTimeModule, OwlNativeDateTimeModule } from 'nshviewer-angular-datetime-picker';

export * from './components/nameserver-history.component';
export { supportedTimezones } from './utils';

export function provideNshViewer() {
  return makeEnvironmentProviders([
    importProvidersFrom(OwlDateTimeModule, OwlNativeDateTimeModule)
  ]);
}