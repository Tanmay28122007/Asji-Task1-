const msg = "Dummy analytics script ran after analytics consent.";
console.log("[Consent Kit demo] " + msg);
const demoStatus = document.getElementById("demo-status");
if (demoStatus) demoStatus.textContent = msg;