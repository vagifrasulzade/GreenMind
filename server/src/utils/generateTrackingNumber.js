const generateTrackingNumber = () => `GRN-${Date.now().toString().slice(-8)}`;

module.exports = generateTrackingNumber;
