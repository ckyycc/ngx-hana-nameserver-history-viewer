# ngx-hana-nameserver-history-viewer

[![npm](https://img.shields.io/npm/v/ngx-hana-nameserver-history-viewer.svg?style=flat-square)](https://www.npmjs.com/package/ngx-hana-nameserver-history-viewer) [![npm downloads](https://img.shields.io/npm/dm/ngx-hana-nameserver-history-viewer.svg)](https://www.npmjs.com/package/ngx-hana-nameserver-history-viewer) [![MIT licensed](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](https://github.com/ckyycc/ngx-hana-nameserver-history-viewer/blob/master/LICENSE)

An Angular 22 module of SAP HANA nameserver history viewer. Supports MDC, different timezone and zoom-in.\
For Angular 21 support please use version ([v21.1.3](https://github.com/ckyycc/ngx-hana-nameserver-history-viewer/tree/21.1.3)).\
For Angular 13 support please use version ([v1.2.1](https://github.com/ckyycc/ngx-hana-nameserver-history-viewer/tree/1.2.1))
For Angular 7 support please use versions ([v1.1.1](https://github.com/ckyycc/ngx-hana-nameserver-history-viewer/tree/1.1.1) ~ [v1.1.3](https://github.com/ckyycc/ngx-hana-nameserver-history-viewer/tree/1.1.3) ).\
For Angular 6 support please use older versions (<= [v1.0.15](https://github.com/ckyycc/ngx-hana-nameserver-history-viewer/tree/1.0.15) ).

## Demo

#### Check out the _[LIVE DEMO](https://ckyycc.github.io/ngx-hana-nameserver-history-viewer/)_ for more information!

![small_demo_nameserver_history_viewer](https://raw.githubusercontent.com/ckyycc/ngx-hana-nameserver-history-viewer/master/src/demo/small-demo.gif)


## Installation
To use ngx-hana-nameserver-history-viewer in your project install it via [npm](https://www.npmjs.com/package/ngx-hana-nameserver-history-viewer):
```
npm install ngx-hana-nameserver-history-viewer --save
```

### Requirements

The library depends on [ngx-selection-table](https://github.com/ckyycc/ngx-selection-table), [ngx-dropdown-list](https://github.com/ckyycc/ngx-dropdown-list), [date-fns](https://github.com/date-fns/date-fns), [papaparse](https://github.com/mholt/PapaParse), [nshviewer-angular-datetime-picker](https://github.com/ckyycc/date-time-picker), [chart.js](https://github.com/chartjs/Chart.js).

The only file required is the ng-pick-datetime `picker.min.css` file:

##### 1. Include the `picker.min.css` file in the `angular.json` file:

```
{
  ...
    "styles": [
      "../node_modules/nshviewer-angular-datetime-picker/assets/style/picker.min.css",
      ...
    ],
  ...
}
```

##### 2. Or import the `picker.min.css` in your main.ts

```TypeScript
import 'nshviewer-angular-datetime-picker/assets/style/picker.min.css';
```

## Usage

> Since v22 the library is **standalone** (Angular 22). Register the providers once in your app config, then import the standalone `NameServerHistoryComponent` wherever you use it. (The old `NameserverHistoryModule` NgModule no longer exists.)

### 1. Register the providers (app config / bootstrap)
```TypeScript
import { ApplicationConfig } from '@angular/core';
import { provideNshViewer } from 'ngx-hana-nameserver-history-viewer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideNshViewer(), // wires the date-time picker dependencies
    // ...other providers
  ]
};
```

### 2. Import the component where you render it
```TypeScript
import { Component } from '@angular/core';
import { NameServerHistoryComponent } from 'ngx-hana-nameserver-history-viewer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NameServerHistoryComponent], // include the standalone component
  templateUrl: './app.component.html',
})
export class AppComponent {}
```
### Enabling nameserver history viewer
```HTML
<ngx-hana-nameserver-history-viewer
  [defaultSelectedItems]="['indexserverMemUsed', 'mvccNum']"
  [hideMeasureColumns]="['Sum', 'Last']"
  [maxRowsLimitation]="100000"
  [showInstruction]="true"
  [timezone]="'America/Vancouver'">
</ngx-hana-nameserver-history-viewer>
```

## Parameters
Name  | Description | Example | 
------------- | ------------- | -------------
defaultSelectedItems  | Item(s) that will be selected by default on the chart. | [defaultSelectedItems]="['indexserverMemUsed', 'mvccNum']"
hideMeasureColumns  | Measure(s) that will be hidden from selection table (controlling area) of the chart. | [hideMeasureColumns]="['Sum', 'Last']"
maxRowsLimitation  | The maximum rows that will be loaded from the selected nameserver history file. **Web page might crash _(OOM of JavaScript VM)_ if this number is too high _(eg: > 500000)_** | [maxRowsLimitation]="100000"
showInstruction  | Flag of instruction | [showInstruction]="true"
timezone  | Timezone name, can't be abbreviation | [timezone]="'America/Vancouver'"
fileBuffer | Blob of the nameserver history, set this if you do not want to choose the file manually | [fileBuffer] = \<Blob of the File>
autoDisplay | Display the chart automatically if [fileBuffer] is set | [autoDisplay] = true


Todo
----
* ~~Support Angular 22~~
* Reduce memory usage
* ...

## Changelog

### v22.0.0
- Upgraded to **Angular 22** — now requires **TypeScript 6.0+** and zone.js `^0.16`.
- Companion peer dependencies bumped to `^22.0.0`: [ngx-dropdown-list](https://github.com/ckyycc/ngx-dropdown-list), [ngx-selection-table](https://github.com/ckyycc/ngx-selection-table) and [nshviewer-angular-datetime-picker](https://github.com/ckyycc/date-time-picker).
- Unit tests migrated from Karma to Vitest.
- Cleared all `npm audit` security advisories.

## License
 [MIT](/LICENSE)
