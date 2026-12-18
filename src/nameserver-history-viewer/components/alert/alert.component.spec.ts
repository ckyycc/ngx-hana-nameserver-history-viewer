import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertComponent } from './alert.component';

describe('AlertComponent', () => {
    let fixture: ComponentFixture<AlertComponent>;

    beforeEach(() => {
        vi.useFakeTimers({ advanceTimeDelta: 1, shouldAdvanceTime: true });
        TestBed.configureTestingModule({ imports: [AlertComponent] });
        fixture = TestBed.createComponent(AlertComponent);
    });
    afterEach(() => vi.useRealTimers());

    it('#01 uses OnPush change detection (not Eager/Default)', () => {
        expect((AlertComponent as any).ɵcmp.onPush).toBe(true);
    });

    it('#02 renders the message (set as a signal inside setTimeout) under OnPush', async () => {
        fixture.componentRef.setInput('alertMessage', 'hello world');
        fixture.componentRef.setInput('alertType', 'info');
        fixture.detectChanges(); // ngOnChanges -> message.set(undefined) + setTimeout(message.set('hello world'))
        // message is still undefined right after -> nothing rendered yet
        expect(fixture.nativeElement.textContent).not.toContain('hello world');
        await vi.advanceTimersByTimeAsync(100); // setTimeout fires -> message signal gets the text
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('hello world');
    });

    it('#03 applies the css class derived from the alertType input', async () => {
        fixture.componentRef.setInput('alertMessage', 'oops');
        fixture.componentRef.setInput('alertType', 'error');
        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(100);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.alert-error')).toBeTruthy();
    });

    it('#04 re-rendering a different message replaces the previous one', async () => {
        fixture.componentRef.setInput('alertMessage', 'first');
        fixture.componentRef.setInput('alertType', 'info');
        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(100);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('first');

        fixture.componentRef.setInput('alertMessage', 'second');
        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(100);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('second');
        expect(fixture.nativeElement.textContent).not.toContain('first');
    });
});
