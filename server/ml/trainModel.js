const fs = require('fs');
const { RandomForestClassifier } = require('ml-random-forest');

const generateData = () => {
  const trainingSet = [];
  const predictions = [];
  
  // Safe / Legitimate Orders (Fraud = 0)
  for (let i = 0; i < 1500; i++) {
    const phoneValid = Math.random() > 0.1 ? 1 : 0;
    const addressLength = Math.random() * (40 - 10) + 10;
    const amount = Math.random() * (10000 - 500) + 500;
    trainingSet.push([phoneValid, addressLength, amount]);
    predictions.push(0);
  }

  // Fake / Fraud Orders (Fraud = 1)
  for (let i = 0; i < 500; i++) {
    const phoneValid = Math.random() > 0.8 ? 1 : 0;
    const addressLength = Math.random() * (15 - 3) + 3;
    const amount = Math.random() * (50000 - 15000) + 15000;
    trainingSet.push([phoneValid, addressLength, amount]);
    predictions.push(1);
  }

  return { trainingSet, predictions };
};

console.log("Generating data...");
const { trainingSet, predictions } = generateData();

const options = {
  seed: 42,
  maxFeatures: 2,
  replacement: true,
  nEstimators: 50
};

console.log("Training Random Forest Model...");
const classifier = new RandomForestClassifier(options);
classifier.train(trainingSet, predictions);

console.log("Saving Model...");
const modelJSON = classifier.toJSON();
fs.writeFileSync('./ml/model.json', JSON.stringify(modelJSON));

// Test it
const result = classifier.predict([[0, 5, 45000]]); // Expected 1
console.log("Test Predict [InvalidPhone, ShortAddr, HighAmt]: Risk =", result[0]);

console.log("Model successfully trained and saved to ml/model.json");
