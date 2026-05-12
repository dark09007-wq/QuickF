const fs = require('fs');

// Read the file
const filePath = './src/app/contexts/BookingContext.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// List of all domains to replace (except @email.com which is for freelancers)
const domainsToReplace = [
  '@retailcorp.ph', '@logistics.com', '@fintech.ph', '@ecommerce.ph', 
  '@startup.ph', '@consulting.ph', '@healthcare.ph', '@restaurant.ph',
  '@education.ph', '@realestate.ph', '@travel.ph', '@fitness.ph',
  '@fashion.ph', '@automotive.ph', '@banking.ph', '@insurance.ph',
  '@telecom.ph', '@energy.ph', '@manufacturing.ph', '@pharma.ph',
  '@shipping.ph', '@agriculture.ph', '@mining.ph', '@water.ph',
  '@construction.ph', '@tech.ph', '@delivery.ph', '@wellness.ph',
  '@startup.com', '@events.ph', '@parking.ph', '@pet.ph',
  '@rideshare.ph', '@language.ph', '@news.ph', '@grocery.ph',
  '@music.ph', '@fintech.com', '@ecommerce.com', '@saas.ph',
  '@media.ph', '@retail.ph', '@gaming.ph', '@education.com',
  '@telecom.com', '@airline.ph', '@bank.ph', '@government.ph',
  '@hospital.ph', '@university.ph'
];

// Replace all domains with @gmail.com
domainsToReplace.forEach(domain => {
  const regex = new RegExp(domain.replace('.', '\\.'), 'g');
  content = content.replace(regex, '@gmail.com');
});

// Write the updated content back
fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated all client emails to @gmail.com');
