const fs = require('fs');

// Generate 2000 synthetic orders
const generateOrders = () => {
  const data = [];
  
  // Safe / Legitimate Orders
  for (let i = 0; i < 1500; i++) {
    data.push({
      input: {
        phoneValid: Math.random() > 0.1 ? 1 : 0, // 90% legitimate phones have proper length
        addressLength: Math.random() * (40 - 10) + 10, // length between 10 and 40 (detailed)
        amount: Math.random() * (10000 - 500) + 500 // 500 to 10k NPR
      },
      output: { fraud: 0 }
    });
  }

  // Fake / Fraud Orders
  for (let i = 0; i < 500; i++) {
    data.push({
      input: {
        phoneValid: Math.random() > 0.8 ? 1 : 0, // 80% frauds use invalid random phones
        addressLength: Math.random() * (15 - 3) + 3, // length between 3 and 15 (short/vague)
        amount: Math.random() * (50000 - 15000) + 15000 // Very high unusual amounts 15k to 50k
      },
      output: { fraud: 1 }
    });
  }

  // Normalize data for Neural Network (Values should be between 0 and 1)
  const normalizedData = data.map(item => ({
    input: {
      phoneValid: item.input.phoneValid,
      addressLength: item.input.addressLength / 50, // max expected length ~50
      amount: item.input.amount / 50000 // max expected amount ~50,000
    },
    output: item.output
  }));

  // Shuffle dataset
  for (let i = normalizedData.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [normalizedData[i], normalizedData[j]] = [normalizedData[j], normalizedData[i]];
  }

  fs.writeFileSync('./ml/dataset.json', JSON.stringify(normalizedData, null, 2));
  console.log("Synthetic dataset generated: ml/dataset.json");
};

generateOrders();
