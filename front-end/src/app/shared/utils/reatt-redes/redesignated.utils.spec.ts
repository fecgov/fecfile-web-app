import { SchBTransaction, ScheduleBTransactionTypes } from '../../models/schb-transaction.model';
import { RedesignatedUtils } from './redesignated.utils';
import { ReattRedesTypes, ReattRedesUtils } from './reatt-redes.utils';
import { testScheduleATransaction, testScheduleBTransaction } from '../unit-test.utils';
import { SchATransaction, ScheduleATransactionTypes } from 'app/shared/models';
import { ReportCodes } from '../report-code.utils';

describe('Redesignated Utils', () => {
  let schAPayload: SchATransaction;
  let payload: SchBTransaction;

  beforeEach(() => {
    payload = testScheduleBTransaction();
    payload.reattribution_redesignation_tag = ReattRedesTypes.REDESIGNATION_TO;
    payload.reatt_redes = testScheduleBTransaction();

    schAPayload = testScheduleATransaction();
    schAPayload.reattribution_redesignation_tag = ReattRedesTypes.REDESIGNATION_TO;
    schAPayload.reatt_redes = testScheduleATransaction();
  });

  describe('overlayTransactionProperties', () => {
    let data;

    it('should handle a different report', () => {
      if (!payload.reatt_redes || !(payload.reatt_redes instanceof SchBTransaction)) throw new Error('Bad test setup');
      expect(payload.reatt_redes.getForm3X()?.report_code).toBe(ReportCodes.Q1);
      const overlay = RedesignatedUtils.overlayTransactionProperties(
        payload.reatt_redes,
        'not-the-same-report-as-orig',
      );
      expect((overlay as SchBTransaction).expenditure_purpose_descrip).toBe(
        '(Originally disclosed on APRIL 15 QUARTERLY REPORT (Q1).) See redesignation below.',
      );
    });

    it('should filter out "expenditure_purpose_descrip" from the transaction fields to validate', () => {
      data = {
        id: '999',
        form_type: 'SB17',
        payee_organization_name: 'foo',
        transaction_type_identifier: ScheduleBTransactionTypes.IN_KIND_CONTRIBUTION_TO_CANDIDATE,
        expenditure_date: undefined,
        expenditure_purpose_descrip: '',
        fields_to_validate: ['abc', 'expenditure_purpose_descrip'],
      };
      payload = SchBTransaction.fromJSON(data);
      expect(payload.fields_to_validate).toEqual(['abc', 'expenditure_purpose_descrip']);
      payload = RedesignatedUtils.overlayTransactionProperties(payload) as SchBTransaction;
      expect(payload.fields_to_validate).toEqual(['abc']);
    });

    it('should filter out "contribution_purpose_descrip" from the transaction fields to validate', () => {
      data = {
        id: '999',
        form_type: 'SA11Ai',
        payee_organization_name: 'foo',
        transaction_type_identifier: ScheduleATransactionTypes.TRIBAL_RECEIPT,
        contribution_date: undefined,
        contribution_purpose_descrip: '',
        fields_to_validate: ['abc', 'contribution_purpose_descrip'],
      };
      schAPayload = SchATransaction.fromJSON(data);
      expect(schAPayload.fields_to_validate).toEqual(['abc', 'contribution_purpose_descrip']);
      schAPayload = RedesignatedUtils.overlayTransactionProperties(schAPayload) as SchATransaction;
      expect(schAPayload.fields_to_validate).toEqual(['abc']);
    });

    it('should alert if transaction has reattribution_redesignation_tag but is not the current report', () => {
      data = {
        id: '999',
        form_type: 'SA11Ai',
        payee_organization_name: 'foo',
        transaction_type_identifier: ScheduleBTransactionTypes.OPERATING_EXPENDITURE,
        expenditure_date: undefined,
        fields_to_validate: ['abc', 'expenditure_purpose_descrip'],
        report_ids: ['1'],
      };
      payload = SchBTransaction.fromJSON(data);
      payload = RedesignatedUtils.overlayTransactionProperties(payload, '2') as SchBTransaction;
    });

    it('should update description and set tag to Redesignated - SchB', () => {
      data = {
        id: '999',
        form_type: 'SA11Ai',
        payee_organization_name: 'foo',
        expenditure_date: undefined,
        transaction_type_identifier: ScheduleBTransactionTypes.OPERATING_EXPENDITURE,
        fields_to_validate: ['abc', 'expenditure_purpose_descrip'],
        report_ids: ['1'],
      };
      payload = SchBTransaction.fromJSON(data);
      payload = RedesignatedUtils.overlayTransactionProperties(payload, '1') as SchBTransaction;
      expect(payload.expenditure_purpose_descrip).toEqual('See redesignation below.');
      expect(payload.reattribution_redesignation_tag).toEqual(ReattRedesTypes.REDESIGNATED);
    });

    it('should update the memo - SchB', () => {
      const updateMemoSpy = vi.spyOn(ReattRedesUtils, 'updateMemo');
      data = {
        id: '999',
        form_type: 'SA11Ai',
        payee_organization_name: 'foo',
        expenditure_date: undefined,
        transaction_type_identifier: ScheduleBTransactionTypes.OPERATING_EXPENDITURE,
        fields_to_validate: ['abc', 'expenditure_purpose_descrip'],
        report_ids: ['1'],
        expenditure_purpose_descrip: 'PURPOSE',
        text4000: 'MEMO',
      };
      payload = SchBTransaction.fromJSON(data);
      payload = RedesignatedUtils.overlayTransactionProperties(payload, '1') as SchBTransaction;

      expect(payload.memo_text).toBeTruthy();
      expect(updateMemoSpy).toHaveBeenCalled();
    });

    it('should update description and set tag to Redesignated - SchA', () => {
      data = {
        id: '999',
        form_type: 'SA11Ai',
        contributor_first_name: 'foo',
        contributor_last_name: 'bar',
        contribution_date: undefined,
        transaction_type_identifier: ScheduleATransactionTypes.INDIVIDUAL_RECEIPT,
        fields_to_validate: ['abc', 'contribution_purpose_descrip'],
        report_ids: ['1'],
      };
      schAPayload = SchATransaction.fromJSON(data);
      schAPayload = RedesignatedUtils.overlayTransactionProperties(schAPayload, '1') as SchATransaction;
      expect(schAPayload.contribution_purpose_descrip).toEqual('See redesignation below.');
      expect(schAPayload.reattribution_redesignation_tag).toEqual(ReattRedesTypes.REDESIGNATED);
    });

    it('should update the memo - SchA', () => {
      const updateMemoSpy = vi.spyOn(ReattRedesUtils, 'updateMemo');
      data = {
        id: '999',
        form_type: 'SA11Ai',
        contributor_first_name: 'foo',
        contributor_last_name: 'bar',
        contribution_date: undefined,
        transaction_type_identifier: ScheduleATransactionTypes.INDIVIDUAL_RECEIPT,
        fields_to_validate: ['abc', 'contribution_purpose_descrip'],
        report_ids: ['1'],
        contribution_purpose_descrip: 'PURPOSE',
        text4000: 'MEMO',
      };
      schAPayload = SchATransaction.fromJSON(data);
      schAPayload = RedesignatedUtils.overlayTransactionProperties(schAPayload, '1') as SchATransaction;

      expect(schAPayload.memo_text).toBeTruthy();
      expect(updateMemoSpy).toHaveBeenCalled();
    });
  });
});
