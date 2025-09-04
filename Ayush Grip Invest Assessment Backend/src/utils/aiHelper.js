
/**
 * Small, human-style AI helper placeholders.
 * Replace these with real AI calls later (OpenAI/Mistral).
 */

function suggestPasswordTips(password) {
  const tips = [];
  if (!password) return ['Choose a secure password.'];
  if (password.length < 10) tips.push('Use at least 10 characters.');
  if (!/[A-Z]/.test(password)) tips.push('Add uppercase letters.');
  if (!/[a-z]/.test(password)) tips.push('Add lowercase letters.');
  if (!/[0-9]/.test(password)) tips.push('Include numbers.');
  if (!/[^A-Za-z0-9]/.test(password)) tips.push('Add special characters like !@#$.');
  return tips;
}

function buildProductDescription(product) {
  const apy = (product.baseApyBps/100).toFixed(2);
  return `${product.name} — ${product.category}. Expected APY ~ ${apy}%. Term: ${product.termMonths} months. Risk: ${product.riskLevel}.`;
}

function portfolioSummary(positions) {
  const total = positions.reduce((s,p)=>s+p.amountCents,0) || 1;
  const byRisk = {};
  positions.forEach(p => {
    byRisk[p.riskLevel] = (byRisk[p.riskLevel] || 0) + p.amountCents;
  });
  const distribution = {};
  Object.keys(byRisk).forEach(k => distribution[k] = Math.round((byRisk[k]/total)*10000)/100);
  return { totalCents: total, distribution };
}

module.exports = { suggestPasswordTips, buildProductDescription, portfolioSummary };
