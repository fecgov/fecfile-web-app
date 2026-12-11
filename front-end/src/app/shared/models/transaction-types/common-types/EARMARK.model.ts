import { INDIVIDUAL_FORM_FIELDS, INDIVIDUAL } from 'app/shared/utils/transaction-type-properties';
import { SchATransactionType } from '../../scha-transaction-type.model';
import {
  STANDARD_DOUBLE_ENTRY_CONTROLS,
  TransactionNavigationControls,
} from '../../transaction-navigation-controls.model';
import { TemplateMapKeyType } from '../../transaction-type.model';
import { ContactTypes } from '../../contact.model';

export abstract class EARMARK extends SchATransactionType {
  override _navigationControls: TransactionNavigationControls = STANDARD_DOUBLE_ENTRY_CONTROLS;
  formFields = INDIVIDUAL_FORM_FIELDS;
  contactTypeOptions: ContactTypes[] = INDIVIDUAL;
  override childTriggerFields = ['organization_name', 'last_name', 'first_name'] as TemplateMapKeyType[];

  override description =
    'This type of receipt requires a memo transaction. Follow this two-step process to create both an earmark receipt and an earmark memo:';
  override accordionTitle = 'STEP ONE';
  override accordionSubText = 'Add receipt and contributor information';
  override formTitle = undefined;
  override dateLabel = 'DATE RECEIVED FROM<br><span class="date-label-nowrap">CONTRIBUTOR BY CONDUIT</span>';
  override footer = undefined;
  override contactTitle = 'Contact';
}
