import {
  Candidate_House_A,
  Candidate_Senate_A,
  Committee_A,
  Committee_B,
  Individual_A_A,
  Individual_B_B,
  MockContact,
  Organization_A,
} from '../requests/library/contacts';
import { makeContact, makeF24, makeF3, makeF3x } from '../requests/methods';
import { F24_24, F3_Q1, F3X, F3X_Q2 } from '../requests/library/reports';

export interface Setup {
  organization?: boolean;
  individual?: boolean;
  individual2?: boolean;
  candidate?: boolean;
  candidateSenate?: boolean;
  committee?: boolean;
  committee2?: boolean;
  report?: F3X;
  reports?: F3X[];
  f24?: boolean;
  f3?: boolean;
}

type ConType = 'organization' | 'individual' | 'individual2' | 'candidate' | 'candidateSenate' | 'committee' | 'committee2';
function addContact(contact: MockContact, results: Results, property: ConType) {
  return new Cypress.Promise((resolve) => {
    makeContact(contact, (response) => {
      results[property] = response.body;
      resolve();
    });
  });
}

interface Results {
  organization: any;
  individual: any;
  individual2: any;
  candidate: any;
  candidateSenate: any;
  committee: any;
  committee2: any;
  report: string;
  reports: string[];
  f24: string | null;
}

export async function DataSetup(setup: Setup = {}) {
  // Initialize results object
  const results: Results = {
    organization: null,
    individual: null,
    individual2: null,
    candidate: null,
    candidateSenate: null,
    committee: null,
    committee2: null,
    report: '',
    reports: [],
    f24: null,
  };

  // Create an array of promises
  const apiCalls = [];

  // Collect API call Chainables based on setup
  if (setup.individual) {
    apiCalls.push(addContact(Individual_A_A, results, 'individual'));
  }

  if (setup.individual2) {
    apiCalls.push(addContact(Individual_B_B, results, 'individual2'));
  }

  if (setup.organization) {
    apiCalls.push(addContact(Organization_A, results, 'organization'));
  }

  if (setup.candidate) {
    apiCalls.push(addContact(Candidate_House_A, results, 'candidate'));
  }

  if (setup.candidateSenate) {
    apiCalls.push(addContact(Candidate_Senate_A, results, 'candidateSenate'));
  }

  if (setup.committee) {
    apiCalls.push(addContact(Committee_A, results, 'committee'));
  }

  if (setup.committee2) {
    apiCalls.push(addContact(Committee_B, results, 'committee2'));
  }

  if (setup.f24) {
    apiCalls.push(
      new Cypress.Promise((resolve) => {
        makeF24(F24_24, (response) => {
          results.f24 = response.body.id;
          resolve();
        });
      }),
    );
  }

  if (setup.f3) {
    apiCalls.push(
      new Cypress.Promise((resolve) => {
        makeF3(F3_Q1, (response) => {
          results.report = response.body.id;
          resolve();
        });
      }),
    );
  } else if (setup.reports) {
    setup.reports.forEach((report, index) => {
      apiCalls.push(
        new Cypress.Promise((resolve) => {
          makeF3x(report, (response) => {
            if (index === 0) results.report = response.body.id;
            results.reports.push(response.body.id);
            resolve();
          });
        }),
      );
    });
  } else {
    apiCalls.push(
      new Cypress.Promise((resolve) => {
        makeF3x(setup.report ?? F3X_Q2, (response) => {
          results.report = response.body.id;
          resolve();
        });
      }),
    );
  }

  // Combine all the Chainables and return them
  await Cypress.Promise.all(apiCalls);
  return results;
}
