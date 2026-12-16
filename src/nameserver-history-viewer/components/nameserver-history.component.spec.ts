import { TestBed } from '@angular/core/testing';
import { NameServerHistoryComponent } from './nameserver-history.component';
import { FSSpecHelper } from '../services/file.service.spec';
import { ChartService, FileService, UIService } from '../services';
import { Alert } from '../types';
import * as utils from '../utils';
import * as fileUtil from '../utils/file-util';

describe('NameServerHistoryComponent', () => {
    beforeEach(() => {
        vi.useFakeTimers({ advanceTimeDelta: 1, shouldAdvanceTime: true });
    });
    afterEach(() => {
        vi.useRealTimers();
    });
    let component: NameServerHistoryComponent;
    let event;
    let mdcFile;
    let spyNameServerHistoryComponent;

    beforeEach(() => {
        mdcFile = FSSpecHelper.getMdcFile();
        event = {};
        event['target'] = {};
        TestBed.configureTestingModule({ providers: [NameServerHistoryComponent, FileService, ChartService, UIService] });
        component = TestBed.inject(NameServerHistoryComponent);

        spyNameServerHistoryComponent = {
            _buildChartFromDataFile: vi.fn().mockName("NameServerHistoryComponent._buildChartFromDataFile"),
            _readPortsFromFile: vi.fn().mockName("NameServerHistoryComponent._readPortsFromFile"),
            _initChartEnv: vi.fn().mockName("NameServerHistoryComponent._initChartEnv"),
            _buildChart: vi.fn().mockName("NameServerHistoryComponent._buildChart")
        };

        // set spy on _readPortsFromFile
        spyNameServerHistoryComponent['_readPortsFromFile'].mockResolvedValue('');
        // set spy on _initChartEnv
        spyNameServerHistoryComponent['_initChartEnv'].mockResolvedValue('');
        // set spy on _buildChartFromDataFile
        spyNameServerHistoryComponent['_buildChartFromDataFile'].mockResolvedValue('');
        // spyNameServerHistoryComponent['_buildChart'].and.returnValue(Promise.resolve(''));


        // set spy on getFileFromDrop (file-util.ts)
        // jasmine.createSpy('getFileFromDrop').and.resolveTo(mdcFile);
        // spyOn(fileUtil, 'getFileFromDrop').and.returnValue(Promise.resolve(mdcFile));
        // jasmine.createSpy('getFileFromDrop', fileUtil.getFileFromDrop).and.returnValue(Promise.resolve(mdcFile));

        // set spy on getTimeRangeString (file-util.ts)
        vi.fn().mockName('getTimeRangeString').mockReturnValue('2000-01-01 ~ 2000-01-02');
        // spyOn(utils, 'getTimeRangeString').and.returnValue('2000-01-01 ~ 2000-01-02');
        // set spy on isEmptyData (ui-util.ts)
        vi.fn().mockName('isEmptyData').mockReturnValue(false);
        // spyUtil = spyOn(utils, 'isEmptyData').and.returnValue(false);

        // set spy on resetChart (chartService)
        vi.spyOn(ChartService.prototype, 'resetChart').mockResolvedValue('');
        // set spy on destroyChart(chartService)
        vi.spyOn(ChartService.prototype, 'destroyChart').mockResolvedValue('');
        // // set spy on convertUnitAndGenerateControlData(uiService)
        // spyOn(UIService.prototype, 'convertUnitAndGenerateControlData').and.returnValue(Promise.resolve(''));
        // // set spy on getHeader(uiService)
        // spyOn(UIService.prototype, 'getHeader').and.returnValue([{headerKey: 'key1', headerText: 'test1'}]);
        // spyOn(UIService.prototype, 'getYScale').and.returnValue('');

    });
    it('#01 fileSelected: should skip the same file', async () => {
        const file = FSSpecHelper.getMdcFile();
        event['target'].files = [file];
        component.file = file;
        await component.fileSelected(event);
        expect(component.abbreviatedFileName).toEqual('or Drop File Here');
        expect(component.enableShowChartButton).toBeFalsy();
    });
    it('#02 fileSelected: should not skip if the selected file is a different one', async () => {
        event['target'].files = [FSSpecHelper.getMdcFile()];
        component.file = FSSpecHelper.getNonMdcFile();
        await component.fileSelected(event);
        expect(component.abbreviatedFileName).toEqual(utils.getAbbreviatedFileName('mdcNameServerHistory.trc'));
        expect(component.enableShowChartButton).toBeTruthy();
    });
    it('#03 fileDropped: should skip the same file', async () => {
        component.abbreviatedFileName = 'or Drop File Here';
        component.file = mdcFile;
        component.fileDropped({ file: mdcFile });
        await vi.advanceTimersByTimeAsync(0);
        expect(component.abbreviatedFileName).toEqual('or Drop File Here');
        expect(component.enableShowChartButton).toBeFalsy();
    });
    it('#04 fileDropped: should not skip if the selected file is a different one', async () => {
        component.file = FSSpecHelper.getNonMdcFile();
        component.fileDropped({ file: FSSpecHelper.getMdcFile() });
        await vi.advanceTimersByTimeAsync(0);
        expect(component.abbreviatedFileName).toEqual(utils.getAbbreviatedFileName('mdcNameServerHistory.trc'));
        expect(component.enableShowChartButton).toBe(true);
    });
    it('#05 loadPorts: should disable showChartButton and enable progress bar', () => {
        component.file = FSSpecHelper.getMdcFile();
        component.loadPorts();
        expect(component.showReadFileProgress).toBe(true);
        expect(component.enableShowChartButton).toBe(false);
    });
    it(`#06 _initPortSelector: should: 1. set the progress to 0; 2. enable showChartButton; 3. disable progress bar when (1) loading ports or (2) the file does not contain the selected Port`, async () => {
        await component['_initPortSelector'](['30001', '30015']).then(() => {
            expect(component.readProgress).toBe(0);
            expect(component.showReadFileProgress).toBe(false);
            expect(component.enableShowChartButton).toBe(true);
        });
    });
    it('#07 resetChart: should disable resetChartButton', () => {
        component.resetChart();
        expect(component.enableResetChartButton).toBe(false);
    });
    it('#08 showChart: should disable resetChartButton and showChartButton', () => {
        component.showChart();
        expect(component.enableResetChartButton).toBe(false);
        expect(component.enableShowChartButton).toBe(false);
    });
    it('#09 showChart: should display error message if start time > end time', async () => {
        component.dateTimeRange = [new Date(1323232323200), new Date(1223232320000)];
        component.showChart();
        await vi.advanceTimersByTimeAsync(0);
        expect(component.alertMessage).toEqual('Time range is not correct.');
        expect(component.alertType).toEqual(Alert.error);
    });
    it('#10 showChart: should enable readFileProgress if file is selected', async () => {
        component.file = mdcFile;
        component.showChart();
        await vi.advanceTimersByTimeAsync(0);
        expect(component.showReadFileProgress).toBeTruthy();
    });
    it('#11 _initChartEnv: should hide chartArea', async () => {
        component.file = mdcFile;
        await component['_initChartEnv']().then(() => {
            expect(component.showChartFlag).toBe(false);
        });
    });
    it('#12 _initChartEnv: should clear all other objects when not switching port', async () => {
        component.file = mdcFile;
        component.time = { '30001': [1, 2, 3] };
        component.data = { '30001': [[{ x: 1, y: 2 }]] };
        component.header = [{ key: 'test', text: 'test' }];
        component.host = 'TEST';
        component.tableSource = ['TEST'];
        await component['_initChartEnv']().then(() => {
            expect(component.time).toEqual({});
            expect(component.data).toEqual({});
            expect(component.header).toEqual([]);
            expect(component.host).toEqual('nameserver history file');
            expect(component.tableSource).toEqual(undefined);
        });
    });
    it('#13 _initChartEnv: should not clear other objects when doing switch port', async () => {
        component.file = mdcFile;
        component.time = { '30001': [1, 2, 3] };
        component.data = { '30001': [[{ x: 1, y: 2 }]] };
        component.header = [{ key: 'test', text: 'test' }];
        component.host = 'TEST';
        component.tableSource = ['TEST'];
        await component['_initChartEnv'](true).then(() => {
            expect(component.time).toEqual({ '30001': [1, 2, 3] });
            expect(component.data).toEqual({ '30001': [[{ x: 1, y: 2 }]] });
            expect(component.header).toEqual([{ key: 'test', text: 'test' }]);
            expect(component.host).toEqual('TEST');
            expect(component.tableSource).toEqual(['TEST']);
        });
    });
    it('#14 switchPortForChart: should show warning message if data does not exist', () => {
        component.time = { '30001': [1111, 2222], '30003': [1111, 2222] };
        component.file = mdcFile;
        const port = '30007';
        component.switchPortForChart(port);
        expect(component.alertMessage).toEqual(`Data of port:${port} is not loaded, please load the data first by clicking the "Show" button.`);
        expect(component.alertType).toEqual(Alert.info);
    });
    it('#15 switchPortForChart: should disable the showChart button and the resetChart button', () => {
        component.time = { '30001': [1111, 2222], '30003': [1111, 2222] };
        component.file = mdcFile;
        component.switchPortForChart('30001');
        expect(component.enableShowChartButton).toBe(false);
        expect(component.enableResetChartButton).toBe(false);
    });
});
