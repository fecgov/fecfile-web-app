import { F6FormTypes, Form6 } from './form-6.model';

describe('Form6', () => {
  it('should create an instance', () => {
    expect(new Form6()).toBeTruthy();
  });

  it('#fromJSON() should return a populated Form6 instance', () => {
    const data = {
      id: '999',
      form_type: F6FormTypes.F6N,
      committee_name: 'foo',
      signer_last_name: 'test_signer_last_name',
      signer_first_name: 'test_signer_first_name',
      signer_middle_name: 'test_signer_middle_name',
      signer_prefix: 'test_pfx',
      signer_suffix: 'test_sfx',
    };
    const form6: Form6 = Form6.fromJSON(data);
    expect(form6).toBeInstanceOf(Form6);
    expect(form6.id).toBe('999');
    expect(form6.form_type).toBe(F6FormTypes.F6N);
    expect(form6.committee_name).toBe('foo');
    expect(form6.signer_last_name).toBe('test_signer_last_name');
    expect(form6.signer_first_name).toBe('test_signer_first_name');
    expect(form6.signer_middle_name).toBe('test_signer_middle_name');
    expect(form6.signer_prefix).toBe('test_pfx');
    expect(form6.signer_suffix).toBe('test_sfx');
  });

  it('should set formLabel to "Form 6', () => {
    const data = {
      id: '999',
      form_type: F6FormTypes.F6A,
      committee_name: 'foo',
    };
    const form = Form6.fromJSON(data);
    expect(form.formLabel).toEqual('Form 6');
  });
});
