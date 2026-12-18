import { TestBed } from '@angular/core/testing';
import { SelectionModel } from '@angular/cdk/collections';
import { NameServerHistoryComponent } from './nameserver-history.component';
import { FSSpecHelper } from '../services/file.service.spec';
import { ChartService, FileService, UIService } from '../services';
import { Alert, Item } from '../types';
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
        component.file.set(file);
        await component.fileSelected(event);
        expect(component.abbreviatedFileName()).toEqual('or Drop File Here');
        expect(component.enableShowChartButton()).toBeFalsy();
    });
    it('#02 fileSelected: should not skip if the selected file is a different one', async () => {
        event['target'].files = [FSSpecHelper.getMdcFile()];
        component.file.set(FSSpecHelper.getNonMdcFile());
        await component.fileSelected(event);
        expect(component.abbreviatedFileName()).toEqual(utils.getAbbreviatedFileName('mdcNameServerHistory.trc'));
        expect(component.enableShowChartButton()).toBeTruthy();
    });
    it('#03 fileDropped: should skip the same file', async () => {
        component.abbreviatedFileName.set('or Drop File Here');
        component.file.set(mdcFile);
        component.fileDropped({ file: mdcFile });
        await vi.advanceTimersByTimeAsync(0);
        expect(component.abbreviatedFileName()).toEqual('or Drop File Here');
        expect(component.enableShowChartButton()).toBeFalsy();
    });
    it('#04 fileDropped: should not skip if the selected file is a different one', async () => {
        component.file.set(FSSpecHelper.getNonMdcFile());
        component.fileDropped({ file: FSSpecHelper.getMdcFile() });
        await vi.advanceTimersByTimeAsync(0);
        expect(component.abbreviatedFileName()).toEqual(utils.getAbbreviatedFileName('mdcNameServerHistory.trc'));
        expect(component.enableShowChartButton()).toBe(true);
    });
    it('#05 loadPorts: should disable showChartButton and enable progress bar', () => {
        component.file.set(FSSpecHelper.getMdcFile());
        component.loadPorts();
        expect(component.showReadFileProgress()).toBe(true);
        expect(component.enableShowChartButton()).toBe(false);
    });
    it(`#06 _initPortSelector: should: 1. set the progress to 0; 2. enable showChartButton; 3. disable progress bar when (1) loading ports or (2) the file does not contain the selected Port`, async () => {
        await component['_initPortSelector'](['30001', '30015']).then(() => {
            expect(component.readProgress()).toBe(0);
            expect(component.showReadFileProgress()).toBe(false);
            expect(component.enableShowChartButton()).toBe(true);
        });
    });
    it('#07 resetChart: should disable resetChartButton', () => {
        component.resetChart();
        expect(component.enableResetChartButton()).toBe(false);
    });
    it('#08 showChart: should disable resetChartButton and showChartButton', () => {
        component.showChart();
        expect(component.enableResetChartButton()).toBe(false);
        expect(component.enableShowChartButton()).toBe(false);
    });
    it('#09 showChart: should display error message if start time > end time', async () => {
        component.dateTimeRange = [new Date(1323232323200), new Date(1223232320000)];
        component.showChart();
        await vi.advanceTimersByTimeAsync(0);
        expect(component.alertMessage()).toEqual('Time range is not correct.');
        expect(component.alertType()).toEqual(Alert.error);
    });
    it('#10 showChart: should enable readFileProgress if file is selected', async () => {
        component.file.set(mdcFile);
        component.showChart();
        await vi.advanceTimersByTimeAsync(0);
        expect(component.showReadFileProgress()).toBeTruthy();
    });
    it('#11 _initChartEnv: should hide chartArea', async () => {
        component.file.set(mdcFile);
        await component['_initChartEnv']().then(() => {
            expect(component.showChartFlag()).toBe(false);
        });
    });
    it('#12 _initChartEnv: should clear all other objects when not switching port', async () => {
        component.file.set(mdcFile);
        component.time = { '30001': [1, 2, 3] };
        component.data = { '30001': [[{ x: 1, y: 2 }]] };
        component.header = [{ key: 'test', text: 'test' }];
        component.host = 'TEST';
        component.tableSource.set(['TEST']);
        await component['_initChartEnv']().then(() => {
            expect(component.time).toEqual({});
            expect(component.data).toEqual({});
            expect(component.header).toEqual([]);
            expect(component.host).toEqual('nameserver history file');
            expect(component.tableSource()).toEqual(undefined);
        });
    });
    it('#13 _initChartEnv: should not clear other objects when doing switch port', async () => {
        component.file.set(mdcFile);
        component.time = { '30001': [1, 2, 3] };
        component.data = { '30001': [[{ x: 1, y: 2 }]] };
        component.header = [{ key: 'test', text: 'test' }];
        component.host = 'TEST';
        component.tableSource.set(['TEST']);
        await component['_initChartEnv'](true).then(() => {
            expect(component.time).toEqual({ '30001': [1, 2, 3] });
            expect(component.data).toEqual({ '30001': [[{ x: 1, y: 2 }]] });
            expect(component.header).toEqual([{ key: 'test', text: 'test' }]);
            expect(component.host).toEqual('TEST');
            expect(component.tableSource()).toEqual(['TEST']);
        });
    });
    it('#14 switchPortForChart: should show warning message if data does not exist', () => {
        component.time = { '30001': [1111, 2222], '30003': [1111, 2222] };
        component.file.set(mdcFile);
        const port = '30007';
        component.switchPortForChart(port);
        expect(component.alertMessage()).toEqual(`Data of port:${port} is not loaded, please load the data first by clicking the "Show" button.`);
        expect(component.alertType()).toEqual(Alert.info);
    });
    it('#15 switchPortForChart: should disable the showChart button and the resetChart button', () => {
        component.time = { '30001': [1111, 2222], '30003': [1111, 2222] };
        component.file.set(mdcFile);
        component.switchPortForChart('30001');
        expect(component.enableShowChartButton()).toBe(false);
        expect(component.enableResetChartButton()).toBe(false);
    });
    it('#16 selectItem: should do nothing when the event has no tableRow', () => {
        expect(() => component.selectItem({})).not.toThrow();
    });
    it('#17 selectItem: should toggle the selection and show the dataset in the chart', () => {
        const row = { KPI: 'indexserverCpu' };
        component['_selection'] = new SelectionModel<any>(true, []);
        const toggleSpy = vi.spyOn(ChartService.prototype, 'toggleDataInChart').mockResolvedValue('');
        component.selectItem({ tableRow: row });
        // the row was not selected before -> after toggle it becomes selected -> dataset shown (hide = false)
        expect(component['_selection'].isSelected(row)).toBe(true);
        expect(toggleSpy).toHaveBeenCalledWith('indexserverCpu', false);
    });
    it('#18 onTimezoneChange: should update the timezone and emit the change', () => {
        const emitSpy = vi.spyOn(component.timezoneChange, 'emit');
        component.onTimezoneChange('Europe/Berlin');
        expect(component.timezone).toEqual('Europe/Berlin');
        expect(emitSpy).toHaveBeenCalledWith('Europe/Berlin');
    });
    it('#19 hiddenColumns: should delegate to uiService.getHiddenColumns', () => {
        const spy = vi.spyOn(UIService.prototype, 'getHiddenColumns').mockReturnValue(['Sum']);
        component.hideMeasureColumns = ['Sum'];
        expect(component.hiddenColumns).toEqual(['Sum']);
        expect(spy).toHaveBeenCalledWith(['Sum']);
    });
    it('#20 kpiColumn/descColumn: should return the KPI and Description items', () => {
        expect(component.kpiColumn).toEqual(Item.kpi);
        expect(component.descColumn).toEqual(Item.description);
    });
    it('#21 defaultTimezone: should return the default timezone from utils', () => {
        expect(component.defaultTimezone).toEqual(utils.defaultTimezone());
    });
    it('#22 switchPortForChart: should do nothing when the port is already displaying', () => {
        component['_currentChartPort'] = '30001';
        component.enableShowChartButton.set(true);
        component.switchPortForChart('30001');
        // early return -> the disable toggle never ran
        expect(component.enableShowChartButton()).toBe(true);
    });
    it('#23 switchPortForChart: should do nothing when no file is selected', () => {
        component.file.set(undefined);
        component.enableShowChartButton.set(true);
        component.switchPortForChart('30001');
        expect(component.enableShowChartButton()).toBe(true);
    });
    it('#24 switchPortForChart: should do nothing for a wildcard port', () => {
        component.file.set(mdcFile);
        component.enableShowChartButton.set(true);
        component.switchPortForChart('0**');
        expect(component.enableShowChartButton()).toBe(true);
    });
    it('#25 switchPortForChart: should rebuild the chart for a valid port when multiple ports exist', async () => {
        component.file.set(mdcFile);
        component.time = { '30001': [1, 2], '30003': [3, 4] };
        const initSpy = vi.spyOn(component as any, '_initChartEnv').mockResolvedValue(undefined);
        const buildSpy = vi.spyOn(component as any, '_buildChart').mockResolvedValue(undefined);
        component.switchPortForChart('30003');
        await vi.advanceTimersByTimeAsync(0);
        expect(initSpy).toHaveBeenCalledWith(true);
        expect(buildSpy).toHaveBeenCalled();
    });
    it('#26 loadPorts: should do nothing when no file is selected', () => {
        component.file.set(undefined);
        component.loadPorts();
        expect(component.showReadFileProgress()).toBe(false);
    });
    it('#27 resetChart: should call chartService.resetChart when tableSource and selection exist', () => {
        const rows = [{ KPI: 'cpu' }];
        component.tableSource.set(rows);
        component['_selection'] = new SelectionModel<any>(true, []);
        const resetSpy = vi.spyOn(ChartService.prototype, 'resetChart').mockResolvedValue('');
        component.resetChart();
        expect(component.enableResetChartButton()).toBe(false);
        expect(resetSpy).toHaveBeenCalledWith(rows, component['_selection']);
    });
    it('#28 _showMessage: should re-trigger the same message after clearing it', async () => {
        component['_showMessage'](Alert.info, 'duplicated');
        expect(component.alertMessage()).toEqual('duplicated');
        // same message again -> cleared immediately, re-set after 100ms
        component['_showMessage'](Alert.info, 'duplicated');
        expect(component.alertMessage()).toBeUndefined();
        await vi.advanceTimersByTimeAsync(100);
        expect(component.alertMessage()).toEqual('duplicated');
    });
    it('#29 _loadSettingsForSelectionsTable: should set the tableSource and preselect the display items', () => {
        const rows = [{ KPI: 'indexserverCpu' }, { KPI: 'memoryUsed' }];
        vi.spyOn(UIService.prototype, 'getSelectionTableRows').mockReturnValue(rows);
        vi.spyOn(UIService.prototype, 'getDisplayItems').mockReturnValue(['indexserverCpu']);
        component['_loadSettingsForSelectionsTable']('30001', 'indexserver');
        expect(component.tableSource()).toEqual(rows);
        expect(component['_selection'].isSelected(rows[0])).toBe(true);
        expect(component['_selection'].isSelected(rows[1])).toBe(false);
    });
    it('#30 _updateServiceHeader: should rename the Service header row to include the port', () => {
        const serviceRow: any = { KPI: 'Service', header: true };
        component.tableSource.set([serviceRow]);
        component['_updateServiceHeader']('30040', 'indexserver');
        expect(serviceRow.KPI).toMatch(/\(30040\)$/);
    });
    it('#31 ngOnChanges: should process a fileBuffer blob in stream mode', async () => {
        component.streamModeFileName = 'stream.trc';
        const blob = new Blob(['dummy content'], { type: 'text/plain' });
        await component.ngOnChanges({
            fileBuffer: { currentValue: blob, previousValue: undefined, firstChange: true, isFirstChange: () => true }
        } as any);
        expect(component.file()).toBeDefined();
        expect(component.port).toBeUndefined();
        expect(component.enableShowChartButton()).toBe(true);
    });
    it('#32 ngOnChanges: should auto display the chart when autoDisplay is set', async () => {
        component.autoDisplay = true;
        component.streamModeFileName = 'stream.trc';
        const showChartSpy = vi.spyOn(component, 'showChart').mockImplementation(() => {});
        const resizeSpy = vi.spyOn(component, 'onResize').mockImplementation(() => {});
        const blob = new Blob(['dummy content'], { type: 'text/plain' });
        await component.ngOnChanges({
            fileBuffer: { currentValue: blob, previousValue: undefined, firstChange: true, isFirstChange: () => true }
        } as any);
        expect(resizeSpy).toHaveBeenCalled();
        expect(showChartSpy).toHaveBeenCalled();
    });
    it('#33 ngOnChanges: should ignore an already-processed file buffer', async () => {
        await component.ngOnChanges({
            fileBuffer: { currentValue: mdcFile, previousValue: undefined, firstChange: true, isFirstChange: () => true }
        } as any);
        expect(component.file()).toBeUndefined();
        expect(component.enableShowChartButton()).toBe(false);
    });
    it('#34 uses OnPush change detection (not Eager/Default) — locks in the zoneless migration', () => {
        expect((NameServerHistoryComponent as any).ɵcmp.onPush).toBe(true);
    });
});
