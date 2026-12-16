import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProgressBarComponent } from './progress-bar.component';

describe('ProgressBarComponent', () => {
    let fixture: ComponentFixture<ProgressBarComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [ProgressBarComponent] });
        fixture = TestBed.createComponent(ProgressBarComponent);
    });

    it('#01 uses OnPush change detection (not Eager/Default)', () => {
        expect((ProgressBarComponent as any).ɵcmp.onPush).toBe(true);
    });

    it('#02 reflects the progress input in the DOM under OnPush', () => {
        fixture.componentRef.setInput('progress', 42);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('42%');
        expect(fixture.nativeElement.textContent).toContain('Parsing...');
        const bar = fixture.nativeElement.querySelector('.bar');
        expect(bar.style.width).toBe('42%');
    });

    it('#03 shows the done state at 100% under OnPush', () => {
        fixture.componentRef.setInput('progress', 100);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Done');
        expect(fixture.nativeElement.querySelector('.bar.is-done')).toBeTruthy();
    });

    it('#04 updates when the input changes again (new value re-renders)', () => {
        fixture.componentRef.setInput('progress', 10);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('10%');

        fixture.componentRef.setInput('progress', 75);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('75%');
        expect(fixture.nativeElement.textContent).not.toContain('10%');
    });
});
