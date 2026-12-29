import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { ReportTypes } from 'app/shared/models';
import { Type24_48 } from 'app/shared/models/reports/form-24.model';
import { Form24Service } from 'app/shared/services/form-24.service';
import { Form6Service } from 'app/shared/services/form-6.service';
import { buildF24Name, ReportFormData, reportFormSchema } from './report-form.schema';

describe('reportFormSchema', () => {
  let form24Service: Form24Service;
  let form6Service: Form6Service;
  let nameValidationCheck: ReturnType<typeof vi.fn>;

  const createForm = (model: ReportFormData, excludeReportIds?: string) => {
    const modelSignal = signal(model);

    const reportForm = TestBed.runInInjectionContext(() =>
      form(modelSignal, reportFormSchema(form24Service, form6Service, excludeReportIds)),
    );

    return { modelSignal, reportForm };
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});

    nameValidationCheck = vi.fn().mockResolvedValue({ valid: true });
    form24Service = { nameValidationCheck } as unknown as Form24Service;
    form6Service = { nameValidationCheck } as unknown as Form6Service;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should require a report type', () => {
    const { reportForm } = createForm({
      type: '',
      f24Type: null,
      name: '',
    });

    expect(reportForm.type().invalid()).toBe(true);
    expect(reportForm.type().errors().length).toBeGreaterThan(0);
  });

  it('should hide the F24 type and name fields when the report type does not require a name', () => {
    const { reportForm } = createForm({
      type: ReportTypes.F3,
      f24Type: null,
      name: '',
    });

    expect(reportForm.f24Type().hidden()).toBe(true);
    expect(reportForm.name().hidden()).toBe(true);

    expect(reportForm.f24Type().valid()).toBe(true);
    expect(reportForm.name().valid()).toBe(true);
  });

  it('should show and require the F24 type and name fields for F24', () => {
    const { reportForm } = createForm({
      type: ReportTypes.F24,
      f24Type: null,
      name: '',
    });

    expect(reportForm.f24Type().hidden()).toBe(false);
    expect(reportForm.name().hidden()).toBe(true);

    expect(reportForm.f24Type().invalid()).toBe(true);

    reportForm.f24Type().value.set('24');
    expect(reportForm.name().hidden()).toBe(false);
    expect(reportForm.f24Type().invalid()).toBe(false);
    expect(reportForm.name().invalid()).toBe(true);
  });

  it('should show and require the name field for F6', () => {
    const { reportForm } = createForm({
      type: ReportTypes.F6,
      f24Type: null,
      name: '',
    });

    expect(reportForm.f24Type().hidden()).toBe(true);
    expect(reportForm.name().hidden()).toBe(false);

    expect(reportForm.name().invalid()).toBe(true);
    expect(reportForm.f24Type().valid()).toBe(true);
  });

  it('should make the name field valid when a name is provided for F6', async () => {
    vi.useFakeTimers();
    const { reportForm } = createForm({
      type: ReportTypes.F6,
      f24Type: null,
      name: 'My Form 6 report',
    });

    await vi.advanceTimersByTimeAsync(500);
    expect(reportForm.name().valid()).toBe(true);
  });

  it('should format the F24 name before checking for duplicates', async () => {
    vi.useFakeTimers();

    nameValidationCheck.mockResolvedValue({ valid: false });

    const { reportForm } = createForm(
      {
        type: ReportTypes.F24,
        f24Type: '24' as Type24_48,
        name: 'Test report',
      },
      'report-id-to-exclude',
    );

    await vi.advanceTimersByTimeAsync(500);

    expect(nameValidationCheck).toHaveBeenCalledWith('24-Hour: Test report', 'report-id-to-exclude');

    expect(reportForm.name().errors()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'exists',
          message: 'This name is already in use. Please choose a different name.',
        }),
      ]),
    );
  });

  it('should not call name validation when the report type is empty', async () => {
    vi.useFakeTimers();

    createForm({
      type: '',
      f24Type: null,
      name: 'Test report',
    });

    await vi.advanceTimersByTimeAsync(500);

    expect(nameValidationCheck).not.toHaveBeenCalled();
  });

  it('should not call name validation when F24 type is not selected', async () => {
    vi.useFakeTimers();

    createForm({
      type: ReportTypes.F24,
      f24Type: null,
      name: 'Test report',
    });

    await vi.advanceTimersByTimeAsync(500);

    expect(nameValidationCheck).not.toHaveBeenCalled();
  });

  it('should not call the F24 service for F6 name validation', async () => {
    vi.useFakeTimers();

    const { reportForm } = createForm({
      type: ReportTypes.F6,
      f24Type: null,
      name: 'Test report',
    });

    await vi.advanceTimersByTimeAsync(500);

    expect(nameValidationCheck).not.toHaveBeenCalled();
    expect(reportForm.name().valid()).toBe(true);
  });

  it('should return a request failed error when name validation throws', async () => {
    vi.useFakeTimers();

    nameValidationCheck.mockRejectedValue(new Error('Request failed'));

    const { reportForm } = createForm({
      type: ReportTypes.F24,
      f24Type: '48' as Type24_48,
      name: 'Test report',
    });

    await vi.advanceTimersByTimeAsync(500);

    expect(reportForm.name().errors()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'requestFailed',
          message: 'Unable to reach server to validate.',
        }),
      ]),
    );
  });
});

describe('buildF24Name', () => {
  it.each([
    ['24', 'Test report', '24-Hour: Test report'],
    ['48', 'Test report', '48-Hour: Test report'],
  ] as const)('should build the name for a %s-hour report', (type, name, expected) => {
    expect(buildF24Name(type, name)).toBe(expected);
  });
});
