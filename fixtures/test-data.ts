export const testData = {
  validUser: {
    email: process.env.TEST_EMAIL || '',
    password: process.env.TEST_PASSWORD || '',
  },
  invalidUser: {
    email: 'invalid@nonexistent.com',
    password: 'invalidpass',
  },
  booking: {
    clientName: 'Test Client',
    contactNumber: '09171234567',
    address: '123 Test Street, Test City',
    preference: 'Female therapist',
  },
  services: {
    swedish: 'Swedish',
    hilot: 'Hilot',
    dagdagay: 'Dagdagay',
  },
  categories: {
    massage: 'Massage',
    scrub: 'Scrub',
    package: 'Package',
    addon: 'Add-on',
  },
};
